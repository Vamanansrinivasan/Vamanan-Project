import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api/client.js';
import { getWhatsAppUrl, showToast } from './utils/helpers.js';
import WhatsAppAuthGate from './components/WhatsAppAuthGate.jsx';
import Sidebar from './components/Sidebar.jsx';
import AppTopBar from './components/AppTopBar.jsx';
import SummaryBlock from './components/SummaryBlock.jsx';
import Dashboard from './components/Dashboard.jsx';
import BillingSystem from './components/BillingSystem.jsx';
import Analysis from './components/Analysis.jsx';
import ManagementDashboard from './components/ManagementDashboard.jsx';
import EmployeeERP from './components/EmployeeERP.jsx';
import WhatsAppLiveToast from './components/WhatsAppLiveToast.jsx';
import WhatsAppDispatchModal from './components/WhatsAppDispatchModal.jsx';

export default function App() {
  const [whatsappPhone, setWhatsappPhone] = useState(
    () => localStorage.getItem('smartstock_wa_phone') || '+91 9876543210'
  );
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');

  const [stock, setStock] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [history, setHistory] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [summaryLog, setSummaryLog] = useState([]);
  const [whatsappDispatches, setWhatsappDispatches] = useState([]);

  const [activeToast, setActiveToast] = useState(null);
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [autoOpenWA, setAutoOpenWA] = useState(false);

  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [apiError, setApiError] = useState('');

  const appendEvent = useCallback(
    (log, dispatch) => {
      if (log) setSummaryLog((prev) => [log, ...prev]);
      if (dispatch) {
        setWhatsappDispatches((prev) => [dispatch, ...prev]);
        setActiveToast({ phone: dispatch.phone, text: dispatch.text });
        if (autoOpenWA) {
          window.open(getWhatsAppUrl(dispatch.phone, dispatch.text), '_blank');
        }
      }
    },
    [autoOpenWA]
  );

  const loadBootstrap = useCallback(async () => {
    const data = await api.bootstrap();
    setStock(data.stock);
    setMenuItems(data.menuItems);
    setHistory(data.history);
    setEmployees(data.employees);
    setAttendance(data.attendance);
    setSummaryLog(data.summaryLog);
    setWhatsappDispatches(data.whatsappDispatches);
    if (data.whatsappPhone) {
      setWhatsappPhone(data.whatsappPhone);
      localStorage.setItem('smartstock_wa_phone', data.whatsappPhone);
    }
  }, []);

  useEffect(() => {
    // Warmly check saved phone from DB when available; ignore silently on initial screen
    api
      .bootstrap()
      .then((data) => {
        if (data.whatsappPhone) {
          setWhatsappPhone(data.whatsappPhone);
          localStorage.setItem('smartstock_wa_phone', data.whatsappPhone);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogin = async (countryCode, number) => {
    setIsLoggingIn(true);
    setApiError('');
    try {
      const auth = await api.loginWhatsApp(countryCode, number);
      setWhatsappPhone(auth.whatsappPhone);
      localStorage.setItem('smartstock_wa_phone', auth.whatsappPhone);
      await loadBootstrap();
      setActiveToast({ phone: auth.dispatch.phone, text: auth.dispatch.text });
      if (autoOpenWA) {
        window.open(getWhatsAppUrl(auth.dispatch.phone, auth.dispatch.text), '_blank');
      }
      setIsLoggedIn(true);
    } catch (err) {
      setApiError(err.message);
      showToast(err.message, 'error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleChangeNumber = () => {
    setIsLoggedIn(false);
  };

  const handleGenerateBill = async (payload) => {
    try {
      const result = await api.createBill(payload);
      setStock(result.stock);
      setHistory((prev) => [result.bill, ...prev]);
      if (result.logs?.length) {
        setSummaryLog((prev) => [...[...result.logs].reverse(), ...prev]);
      }
      if (result.dispatches?.length) {
        setWhatsappDispatches((prev) => [...[...result.dispatches].reverse(), ...prev]);
        const latest = result.dispatches[result.dispatches.length - 1];
        setActiveToast({ phone: latest.phone, text: latest.text });
        if (autoOpenWA) {
          window.open(getWhatsAppUrl(latest.phone, latest.text), '_blank');
        }
      }
      showToast('Bill generated and WhatsApp notification sent!');
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleQuickRestock = async (itemId) => {
    try {
      const result = await api.restockInventory(itemId);
      setStock((prev) => prev.map((s) => (s.id === itemId ? result.item : s)));
      appendEvent(result.log, result.dispatch);
      showToast(`Restocked ${result.item.name} & WhatsApp alert sent!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddStock = async (payload) => {
    try {
      const result = await api.addInventory(payload);
      setStock((prev) => [...prev, result.item]);
      appendEvent(result.log, result.dispatch);
      showToast('Inventory Added & WhatsApp alert sent!');
      return result.item;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const handleAddMenu = async (payload) => {
    try {
      const result = await api.addMenuItem(payload);
      setMenuItems((prev) => [...prev, result.item]);
      appendEvent(result.log, result.dispatch);
      showToast('Menu Item Added & WhatsApp alert sent!');
      return result.item;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const handleAddEmployee = async (payload) => {
    try {
      const result = await api.addEmployee(payload);
      setEmployees((prev) => [...prev, result.employee]);
      appendEvent(result.log, result.dispatch);
      showToast('Employee Added & WhatsApp alert dispatched!');
      return result.employee;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const handleMarkAttendance = async (empId, status, overtimeHours) => {
    try {
      const result = await api.updateAttendance(empId, status, overtimeHours);
      setAttendance((prev) => ({ ...prev, [empId]: result.attendance }));
      appendEvent(result.log, result.dispatch);
      const emp = employees.find((e) => e.id === empId);
      showToast(`Attendance updated for ${emp?.name} & WhatsApp alert dispatched!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDispatchAnalysisWhatsApp = async (totalRevenue, totalLabor, usage) => {
    try {
      const result = await api.dispatchAnalysis({
        totalRevenue,
        totalLabor,
        ingredientUsageCount: Object.keys(usage).length
      });
      appendEvent(result.log, result.dispatch);
      showToast('Daily Analysis summary dispatched to WhatsApp!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSendDailySummaryToWhatsApp = async () => {
    try {
      const result = await api.sendExecutiveSummary();
      appendEvent(result.log, result.dispatch);
      window.open(getWhatsAppUrl(result.phone, result.text), '_blank');
      showToast('Executive briefing prepared & WhatsApp Web launched!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSendTestWhatsApp = async () => {
    try {
      const result = await api.sendTestWhatsApp();
      appendEvent(result.log, result.dispatch);
      showToast('Test WhatsApp message generated!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (!isLoggedIn) {
    return (
      <WhatsAppAuthGate
        onLogin={handleLogin}
        savedPhone={whatsappPhone}
        isSubmitting={isLoggingIn}
        apiError={apiError}
      />
    );
  }

  return (
    <React.Fragment>
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        summaryCount={summaryLog.length}
        whatsappPhone={whatsappPhone}
        onOpenDispatchCenter={() => setIsDispatchModalOpen(true)}
      />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          overflow: 'hidden'
        }}
      >
        <AppTopBar
          currentView={currentView}
          whatsappPhone={whatsappPhone}
          onOpenDispatchCenter={() => setIsDispatchModalOpen(true)}
          onChangeNumber={handleChangeNumber}
        />

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {currentView === 'dashboard' && (
            <Dashboard
              stock={stock}
              onQuickRestock={handleQuickRestock}
              setCurrentView={setCurrentView}
              summaryLog={summaryLog}
              history={history}
              employees={employees}
              attendance={attendance}
              menuItems={menuItems}
              whatsappPhone={whatsappPhone}
              dispatchesCount={whatsappDispatches.length}
              onSendDailySummaryToWhatsApp={handleSendDailySummaryToWhatsApp}
            />
          )}

          {currentView === 'summary' && (
            <div className="main-content">
              <SummaryBlock
                summaryLog={summaryLog}
                stock={stock}
                history={history}
                employees={employees}
                attendance={attendance}
                menuItems={menuItems}
                whatsappPhone={whatsappPhone}
                dispatchesCount={whatsappDispatches.length}
                onSendDailySummaryToWhatsApp={handleSendDailySummaryToWhatsApp}
              />
            </div>
          )}

          {currentView === 'billing' && (
            <BillingSystem
              stock={stock}
              menuItems={menuItems}
              onGenerateBill={handleGenerateBill}
            />
          )}

          {currentView === 'analysis' && (
            <Analysis
              history={history}
              menuItems={menuItems}
              stock={stock}
              onDispatchAnalysisWhatsApp={handleDispatchAnalysisWhatsApp}
            />
          )}

          {currentView === 'management' && (
            <ManagementDashboard
              stock={stock}
              onAddStock={handleAddStock}
              onAddMenu={handleAddMenu}
            />
          )}

          {currentView === 'erp' && (
            <EmployeeERP
              employees={employees}
              attendance={attendance}
              onAddEmployee={handleAddEmployee}
              onMarkAttendance={handleMarkAttendance}
            />
          )}
        </div>
      </div>

      <WhatsAppLiveToast toast={activeToast} onClose={() => setActiveToast(null)} />

      <WhatsAppDispatchModal
        isOpen={isDispatchModalOpen}
        onClose={() => setIsDispatchModalOpen(false)}
        dispatches={whatsappDispatches}
        whatsappPhone={whatsappPhone}
        autoOpen={autoOpenWA}
        setAutoOpen={setAutoOpenWA}
        onSendTest={handleSendTestWhatsApp}
      />
    </React.Fragment>
  );
}
