import React, { useState } from 'react'
import ReactApexChart from 'react-apexcharts'
import APP_DATA from '../../assets/AppData.json'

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
}

const APP_COLORS = [
    '#4318FF', '#00488d', '#006a6a', '#7b3200', '#e53e3e',
    '#d69e2e', '#38a169', '#3182ce', '#805ad5', '#dd6b20'
]

// Filter only apps with actual usage
const ACTIVE_DATA = APP_DATA.filter(a => a.totalTime > 0 && a.lastTimeUsed > 0)

const msToHrMin = (ms) => {
    const totalMin = Math.floor(ms / 60000)
    const h = Math.floor(totalMin / 60)
    const m = totalMin % 60
    return h > 0 ? `${h}h ${m}m` : `${m}m`
}

const getAppName = (pkg) => APP_NAME_MAP[pkg] || pkg.split('.').pop().replace(/([A-Z])/g, ' $1').trim()

const getDateKey = (ts) => new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

const getHourKey = (ts) => new Date(ts).getHours()

export default function AppActivity() {
    const [view, setView] = useState('daily') // 'daily' | 'hourly'
    const [selectedDate, setSelectedDate] = useState(null)

    // Group by date
    const byDate = ACTIVE_DATA.reduce((acc, item) => {
        const date = getDateKey(item.lastTimeUsed)
        if (!acc[date]) acc[date] = []
        acc[date].push(item)
        return acc
    }, {})

    const sortedDates = Object.keys(byDate).sort((a, b) => new Date(b) - new Date(a))
    const activeDate = selectedDate || sortedDates[0]

    // Total screen time per day
    const dailyTotals = sortedDates.map(date => ({
        date,
        totalMs: byDate[date].reduce((s, a) => s + a.totalTime, 0),
        apps: byDate[date].sort((a, b) => b.totalTime - a.totalTime)
    }))

    // Hourly breakdown for selected date
    const hourlyData = Array(24).fill(0)
    byDate[activeDate]?.forEach(item => {
        const h = getHourKey(item.lastTimeUsed)
        hourlyData[h] += item.totalTime
    })

    const totalMs = ACTIVE_DATA.reduce((s, a) => s + a.totalTime, 0)
    const uniquePkgs = [...new Set(ACTIVE_DATA.map(a => a.packageName))].length

    // Daily chart
    const dailyChartOptions = {
        chart: { type: 'bar', toolbar: { show: false }, fontFamily: 'Inter, sans-serif' },
        plotOptions: { bar: { borderRadius: 6, columnWidth: '50%' } },
        dataLabels: { enabled: false },
        xaxis: {
            categories: dailyTotals.map(d => d.date),
            labels: { style: { colors: '#718096', fontSize: '11px' } }
        },
        yaxis: { labels: { formatter: v => msToHrMin(v), style: { colors: '#718096' } } },
        colors: ['#00488d'],
        grid: { borderColor: '#EDF2F7', strokeDashArray: 4 },
        tooltip: { y: { formatter: val => msToHrMin(val) } },
    }

    // Hourly chart
    const hourlyChartOptions = {
        chart: { type: 'bar', toolbar: { show: false }, fontFamily: 'Inter, sans-serif' },
        plotOptions: { bar: { borderRadius: 4, columnWidth: '60%' } },
        dataLabels: { enabled: false },
        xaxis: {
            categories: Array.from({ length: 24 }, (_, i) => {
                const h = i % 12 || 12
                return `${h}${i < 12 ? 'a' : 'p'}`
            }),
            labels: { style: { colors: '#718096', fontSize: '10px' } }
        },
        yaxis: { labels: { formatter: v => msToHrMin(v), style: { colors: '#718096' } } },
        colors: ['#4318FF'],
        grid: { borderColor: '#EDF2F7', strokeDashArray: 4 },
        tooltip: {
            x: { formatter: (_, { dataPointIndex: i }) => `${i}:00 - ${i + 1}:00` },
            y: { formatter: val => msToHrMin(val) }
        },
    }

    const activeDayData = dailyTotals.find(d => d.date === activeDate)
    const maxMs = Math.max(...(activeDayData?.apps.map(a => a.totalTime) || [1]))

    return (
        <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px', background: '#f4faff', minHeight: '100vh' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#001f2a', fontFamily: 'Manrope, sans-serif' }}>App Activity</h2>
                    <p style={{ margin: '4px 0 0', color: '#424752', fontSize: '14px' }}>Daily & hourly usage breakdown from device data.</p>
                </div>
                {/* Daily / Hourly Toggle */}
                <div style={{ display: 'flex', background: '#e2e8f0', borderRadius: '10px', padding: '4px', gap: '2px' }}>
                    {['daily', 'hourly'].map(v => (
                        <button key={v} onClick={() => setView(v)} style={{
                            padding: '8px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '700',
                            background: view === v ? '#00488d' : 'transparent',
                            color: view === v ? '#fff' : '#718096',
                            transition: 'all 0.2s'
                        }}>
                            {v === 'daily' ? 'Daily' : 'Hourly'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                {[
                    { label: 'Total Screen Time', value: msToHrMin(totalMs) },
                    { label: 'Active Days', value: sortedDates.length },
                    { label: 'Active Apps', value: uniquePkgs },
                    { label: 'Daily Avg', value: msToHrMin(totalMs / sortedDates.length) },
                ].map((m, i) => (
                    <div key={i} style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
                        <p style={{ margin: '0 0 10px', fontSize: '10px', fontWeight: '700', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{m.label}</p>
                        <h3 style={{ margin: 0, fontSize: '26px', fontWeight: '800', color: '#001f2a', fontFamily: 'Manrope, sans-serif' }}>{m.value}</h3>
                    </div>
                ))}
            </div>

            {/* Chart */}
            <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#001f2a' }}>
                            {view === 'daily' ? 'Screen Time by Day' : `Hourly Breakdown — ${activeDate}`}
                        </h3>
                        <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#718096' }}>
                            {view === 'daily' ? 'Total usage per day across all apps' : 'Usage distribution across 24 hours'}
                        </p>
                    </div>
                    {view === 'hourly' && (
                        <select value={activeDate} onChange={e => setSelectedDate(e.target.value)}
                            style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px', color: '#001f2a', background: '#f8fafc', cursor: 'pointer' }}>
                            {sortedDates.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    )}
                </div>
                <ReactApexChart
                    key={view}
                    options={view === 'daily' ? dailyChartOptions : hourlyChartOptions}
                    series={[{
                        name: view === 'daily' ? 'Screen Time' : 'Usage',
                        data: view === 'daily'
                            ? dailyTotals.map(d => d.totalMs)
                            : hourlyData
                    }]}
                    type="bar" height={260}
                />
            </div>

            {/* Date-wise App List */}
            {sortedDates.map((date, di) => {
                const dayApps = byDate[date].sort((a, b) => b.totalTime - a.totalTime)
                const dayTotal = dayApps.reduce((s, a) => s + a.totalTime, 0)
                const dayMax = dayApps[0]?.totalTime || 1

                return (
                    <div key={date} style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
                        {/* Date Header */}
                        <div style={{ padding: '14px 24px', background: '#f8fafc', borderBottom: '1px solid #EDF2F7', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: di === 0 ? '#00488d' : '#cbd5e0', display: 'inline-block' }} />
                                <span style={{ fontSize: '11px', fontWeight: '800', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                    {di === 0 ? `Today — ${date}` : date}
                                </span>
                            </div>
                            <span style={{ fontSize: '13px', fontWeight: '700', color: '#00488d' }}>
                                Total: {msToHrMin(dayTotal)}
                            </span>
                        </div>

                        {/* App Rows */}
                        <div style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {dayApps.map((item, i) => {
                                const name = getAppName(item.packageName)
                                const pct = (item.totalTime / dayMax) * 100
                                const color = APP_COLORS[i % APP_COLORS.length]
                                const time = new Date(item.lastTimeUsed).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

                                return (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                        {/* Icon */}
                                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '800', fontSize: '12px', flexShrink: 0 }}>
                                            {name.slice(0, 2).toUpperCase()}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                                <div>
                                                    <p style={{ margin: 0, fontWeight: '600', fontSize: '14px', color: '#001f2a' }}>{name}</p>
                                                    <p style={{ margin: 0, fontSize: '11px', color: '#a0aec0' }}>Last used {time}</p>
                                                </div>
                                                <p style={{ margin: 0, fontWeight: '700', fontSize: '14px', color: color }}>{msToHrMin(item.totalTime)}</p>
                                            </div>
                                            {/* Progress Bar */}
                                            <div style={{ background: '#EDF2F7', borderRadius: '999px', height: '5px' }}>
                                                <div style={{ width: `${pct}%`, background: color, height: '5px', borderRadius: '999px' }} />
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
