import React, { useEffect, useMemo, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import useAxios from '../../hooks/useAxios.jsx';
import useAuthStore from '../../store/authStore';
import useUserStore from '../../store/userStore';
import { Button } from '@chakra-ui/react';
import { RiRefreshFill } from 'react-icons/ri';
import { IoRefreshSharp } from 'react-icons/io5';

const APP_NAME_MAP = {
  'com.questpay': 'QuestPay',
  'com.questpay.merchant': 'QuestPay Merchant',
  'com.nutrisearch.apps': 'NutriSearch',
  'com.roomexpense': 'Room Expense',
  'com.android.chrome': 'Chrome',
  'com.google.android.contacts': 'Contacts',
  'com.google.android.apps.nexuslauncher': 'Launcher',
  'com.google.android.documentsui': 'Files',
  'com.google.android.photopicker': 'Photo Picker',
  'com.google.android.apps.photos': 'Photos',
  'com.android.settings': 'Settings',
  'com.android.intentresolver': 'Share Menu',
  'com.google.android.permissioncontroller': 'Permissions',
};

const APP_COLORS = [
  '#4318FF',
  '#00488d',
  '#006a6a',
  '#7b3200',
  '#e53e3e',
  '#d69e2e',
  '#38a169',
  '#3182ce',
  '#805ad5',
  '#dd6b20',
];

const msToHrMin = (ms) => {
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const getAppName = (item) =>
  item.appName ||
  APP_NAME_MAP[item.packageName] ||
  item.packageName.split('.').pop().replace(/([A-Z])/g, ' $1').trim();

const getLocalDayKey = (ts) => {
  const date = new Date(ts);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getDayLabel = (dayKey) => {
  const [year, month, day] = dayKey.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getHourKey = (ts) => new Date(ts).getHours();

export default function AppActivity() {
  const [view, setView] = useState('daily');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [activeData, setActiveData] = useState([]);
  const [activityError, setActivityError] = useState('');
  const { get, loading } = useAxios();
  const user = useAuthStore((state) => state.user);
  const users = useUserStore((state) => state.users) || [];

  const activeUserId = selectedUserId || user?._id || '';

  const selectedUser = useMemo(() => {
    return users.find((item) => item._id === activeUserId) || user || null;
  }, [activeUserId, user, users]);

  useEffect(() => {
    if (!user?._id) {
      return;
    }

    const hasCurrentUserInList = users.some((item) => item._id === user._id);
    if (!selectedUserId && hasCurrentUserInList) {
      setSelectedUserId(user._id);
    }
  }, [selectedUserId, user, users]);

  useEffect(() => {
    if (!activeUserId) {
      return;
    }

    setActivityError('');
    setActiveData([]);

    get(`/app-activity/${activeUserId}`)
      .then((res) => {
        const records = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setActiveData(records.filter((item) => item.totalTime > 0 && item.lastTimeUsed > 0));
      })
      .catch((err) => {
        setActivityError(err.response?.data?.error || err.message || 'Failed to load app activity');
      });
  }, [activeUserId, get]);

  const dateEntries = useMemo(() => {
    const grouped = activeData.reduce((acc, item) => {
      const dayKey = getLocalDayKey(item.lastTimeUsed);
      if (!acc[dayKey]) {
        acc[dayKey] = [];
      }
      acc[dayKey].push(item);
      return acc;
    }, {});

    return Object.keys(grouped)
      .sort((a, b) => b.localeCompare(a))
      .map((dayKey) => ({
        dayKey,
        label: getDayLabel(dayKey),
        apps: [...grouped[dayKey]].sort((a, b) => b.totalTime - a.totalTime),
      }));
  }, [activeData]);

  const dateOptions = useMemo(
    () => dateEntries.map((entry) => ({ value: entry.dayKey, label: entry.label })),
    [dateEntries]
  );

  const todayKey = getLocalDayKey(Date.now());
  const todayEntry = dateEntries.find((entry) => entry.dayKey === todayKey);

  useEffect(() => {
    if (!dateEntries.length) {
      setSelectedDate('');
      return;
    }

    const hasSelectedDate = dateEntries.some((entry) => entry.dayKey === selectedDate);
    if (!selectedDate || !hasSelectedDate) {
      setSelectedDate(dateEntries[0].dayKey);
    }
  }, [dateEntries, selectedDate]);

  const selectedEntry = dateEntries.find((entry) => entry.dayKey === selectedDate) || dateEntries[0] || null;
  const selectedDayApps = selectedEntry?.apps || [];
  const selectedDateLabel = selectedEntry?.label || '-';

  const dailyTotals = dateEntries.map((entry) => ({
    date: entry.label,
    totalMs: entry.apps.reduce((sum, item) => sum + item.totalTime, 0),
  }));

  const selectedDateTotalMs = selectedDayApps.reduce((sum, item) => sum + item.totalTime, 0);
  const todayTotalMs = todayEntry ? todayEntry.apps.reduce((sum, item) => sum + item.totalTime, 0) : 0;
  const dailyAverageMs = dailyTotals.length
    ? dailyTotals.reduce((sum, item) => sum + item.totalMs, 0) / dailyTotals.length
    : 0;
  const uniquePkgs = [...new Set(activeData.map((item) => item.packageName))].length;
  const hourlyData = Array(24).fill(0);

  selectedDayApps.forEach((item) => {
    hourlyData[getHourKey(item.lastTimeUsed)] += item.totalTime;
  });

  const exceedsDayLimit = selectedDateTotalMs > 24 * 60 * 60 * 1000;

  const dailyChartOptions = {
    chart: { type: 'bar', toolbar: { show: false }, fontFamily: 'Inter, sans-serif' },
    plotOptions: { bar: { borderRadius: 6, columnWidth: '50%' } },
    dataLabels: { enabled: false },
    xaxis: {
      categories: dailyTotals.map((item) => item.date),
      labels: { style: { colors: '#718096', fontSize: '11px' } },
    },
    yaxis: { labels: { formatter: (value) => msToHrMin(value), style: { colors: '#718096' } } },
    colors: ['#00488d'],
    grid: { borderColor: '#EDF2F7', strokeDashArray: 4 },
    tooltip: { y: { formatter: (value) => msToHrMin(value) } },
  };

  const hourlyChartOptions = {
    chart: { type: 'bar', toolbar: { show: false }, fontFamily: 'Inter, sans-serif' },
    plotOptions: { bar: { borderRadius: 4, columnWidth: '60%' } },
    dataLabels: { enabled: false },
    xaxis: {
      categories: Array.from({ length: 24 }, (_, index) => `${index % 12 || 12}${index < 12 ? 'a' : 'p'}`),
      labels: { style: { colors: '#718096', fontSize: '10px' } },
    },
    yaxis: { labels: { formatter: (value) => msToHrMin(value), style: { colors: '#718096' } } },
    colors: ['#4318FF'],
    grid: { borderColor: '#EDF2F7', strokeDashArray: 4 },
    tooltip: {
      x: { formatter: (_, { dataPointIndex }) => `${dataPointIndex}:00 - ${dataPointIndex + 1}:00` },
      y: { formatter: (value) => msToHrMin(value) },
    },
  };

  const getData = async ()=>{
    const res= await get(`/app-activity/get/${activeUserId}`)
    console.log(res)
  }

  return (
    <div style={{ padding: '32px', paddingTop: '50px', display: 'flex', flexDirection: 'column', gap: '24px', background: '#f4faff', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <p style={{ margin: '4px 0 0', color: '#424752', fontSize: '14px' }}>
            Daily & hourly usage breakdown from device data.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            value={activeUserId}
            onChange={(event) => setSelectedUserId(event.target.value)}
            style={{
              minWidth: '260px',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid #dbe3ef',
              background: '#fff',
              color: '#1a202c',
              fontSize: '13px',
              fontWeight: '600',
            }}>
            {user?._id ? (
              <option value={user._id}>{`${user.name || 'My Profile'} (${user.roomCode || 'Current User'})`}</option>
            ) : null}
            {users
              .filter((item) => item._id !== user?._id)
              .map((item) => (
                <option key={item._id} value={item._id}>
                  {`${item.name} (${item.roomCode} • ${item.role})`}
                </option>
              ))}
          </select>

          <select
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            style={{
              minWidth: '180px',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid #dbe3ef',
              background: '#fff',
              color: '#1a202c',
              fontSize: '13px',
              fontWeight: '600',
            }}>
            {dateOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Button
          onClick={getData}
            iconSpacing={'-0.5'}
            variant={'outline'}>
            <IoRefreshSharp />
          </Button>

          <div style={{ display: 'flex', background: '#e2e8f0', borderRadius: '10px', padding: '4px', gap: '2px' }}>
            {['daily', 'hourly'].map((mode) => (
              <button
                key={mode}
                onClick={() => setView(mode)}
                style={{
                  padding: '8px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '700',
                  background: view === mode ? '#00488d' : 'transparent',
                  color: view === mode ? '#fff' : '#718096',
                  transition: 'all 0.2s',
                }}>
                {mode === 'daily' ? 'Daily' : 'Hourly'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 22px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <p style={{ margin: 0, fontSize: '11px', fontWeight: '800', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Selected User
          </p>
          <h3 style={{ margin: '6px 0 2px', fontSize: '20px', color: '#001f2a' }}>{selectedUser?.name || 'Current User'}</h3>
          <p style={{ margin: 0, fontSize: '13px', color: '#718096' }}>{selectedUser?.email || user?.email || 'No email'}</p>
        </div>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div>
            <p style={{ margin: 0, fontSize: '11px', fontWeight: '800', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Role</p>
            <p style={{ margin: '6px 0 0', fontSize: '14px', fontWeight: '700', color: '#00488d' }}>{selectedUser?.role || user?.role || 'mate'}</p>
          </div>
          <div>
            <p style={{ margin: 0, fontSize: '11px', fontWeight: '800', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Room</p>
            <p style={{ margin: '6px 0 0', fontSize: '14px', fontWeight: '700', color: '#00488d' }}>{selectedUser?.roomCode || user?.roomCode || '-'}</p>
          </div>
          <div>
            <p style={{ margin: 0, fontSize: '11px', fontWeight: '800', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Status</p>
            <p style={{ margin: '6px 0 0', fontSize: '14px', fontWeight: '700', color: selectedUser?.isApproved ? '#2f855a' : '#c53030' }}>
              {selectedUser?.isApproved ? 'Approved' : 'Pending'}
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '32px', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
          <p style={{ color: '#718096', fontSize: '14px' }}>Loading activity data...</p>
        </div>
      ) : null}

      {activityError ? (
        <div style={{ padding: '16px 20px', borderRadius: '12px', background: '#fff5f5', color: '#c53030', border: '1px solid #feb2b2' }}>
          Failed to load activity: {activityError}
        </div>
      ) : null}

      {!loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          {[
            { label: 'Today Activity Time', value: msToHrMin(todayTotalMs) },
            { label: 'Selected Date', value: selectedDateLabel },
            { label: 'Active Apps', value: uniquePkgs },
            { label: 'Daily Avg', value: msToHrMin(dailyAverageMs) },
          ].map((item, index) => (
            <div key={index} style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
              <p style={{ margin: '0 0 10px', fontSize: '10px', fontWeight: '700', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{item.label}</p>
              <h3 style={{ margin: 0, fontSize: '26px', fontWeight: '800', color: '#001f2a', fontFamily: 'Manrope, sans-serif' }}>{item.value}</h3>
            </div>
          ))}
        </div>
      ) : null}

      {exceedsDayLimit ? (
        <div style={{ padding: '14px 18px', borderRadius: '12px', background: '#fffbea', color: '#975a16', border: '1px solid #f6e05e' }}>
          Selected date total {msToHrMin(selectedDateTotalMs)} aa raha hai, jo 24h se zyada hai. Ye usually tab hota hai jab API cumulative ya overlapping app-usage records return karti hai, isliye 05 Apr par 26h 11m possible dikh raha hai.
        </div>
      ) : null}

      {!loading && activeData.length > 0 ? (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '12px', flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#001f2a' }}>
                {view === 'daily' ? 'Screen Time by Day' : `Hourly Breakdown — ${selectedDateLabel}`}
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#718096' }}>
                {view === 'daily' ? 'Total usage per day across all apps' : 'Usage distribution across 24 hours for selected date'}
              </p>
            </div>
          </div>
          <ReactApexChart
            key={`${view}-${activeUserId}-${selectedDate}`}
            options={view === 'daily' ? dailyChartOptions : hourlyChartOptions}
            series={[
              {
                name: view === 'daily' ? 'Screen Time' : 'Usage',
                data: view === 'daily' ? dailyTotals.map((item) => item.totalMs) : hourlyData,
              },
            ]}
            type='bar'
            height={260}
          />
        </div>
      ) : null}

      {!loading && activeData.length === 0 && !activityError ? (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '40px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
          <p style={{ color: '#718096', fontSize: '14px', margin: 0 }}>No activity data found for {selectedUser?.name || 'this user'}.</p>
        </div>
      ) : null}

      {!loading && selectedEntry ? (
        <div style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <div style={{ padding: '14px 24px', background: '#f8fafc', borderBottom: '1px solid #EDF2F7', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#00488d', display: 'inline-block' }} />
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {selectedDateLabel}
              </span>
            </div>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#00488d' }}>Total: {msToHrMin(selectedDateTotalMs)}</span>
          </div>

          <div style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {selectedDayApps.map((item, itemIndex) => {
              const name = getAppName(item);
              const dayMax = selectedDayApps[0]?.totalTime || 1;
              const pct = (item.totalTime / dayMax) * 100;
              const color = APP_COLORS[itemIndex % APP_COLORS.length];
              const time = new Date(item.lastTimeUsed).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

              return (
                <div key={`${selectedDate}-${item.packageName}-${itemIndex}`} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '800', fontSize: '12px', flexShrink: 0 }}>
                    {name.slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', gap: '12px' }}>
                      <div>
                        <p style={{ margin: 0, fontWeight: '600', fontSize: '14px', color: '#001f2a' }}>{name}</p>
                        <p style={{ margin: 0, fontSize: '11px', color: '#a0aec0' }}>Last used {time}</p>
                      </div>
                      <p style={{ margin: 0, fontWeight: '700', fontSize: '14px', color }}>{msToHrMin(item.totalTime)}</p>
                    </div>
                    <div style={{ background: '#EDF2F7', borderRadius: '999px', height: '5px' }}>
                      <div style={{ width: `${pct}%`, background: color, height: '5px', borderRadius: '999px' }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
