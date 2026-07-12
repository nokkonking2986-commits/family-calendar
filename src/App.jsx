import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Share2, Bell, Repeat2, LogOut, Loader } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getDatabase, ref, set, get, update, remove, onValue, off } from 'firebase/database';
import firebaseConfig from './firebase-config';

let firebaseApp, auth, database;
try {
  firebaseApp = initializeApp(firebaseConfig);
  auth = getAuth(firebaseApp);
  database = getDatabase(firebaseApp);
} catch (error) {
  console.error('Firebase initialization error:', error);
}

const COLORS = [
  { name: '赤', hex: '#EF4444' }, { name: 'オレンジ', hex: '#F97316' }, { name: '黄', hex: '#FBBF24' }, { name: '緑', hex: '#10B981' }, { name: 'ターコイズ', hex: '#14B8A6' }, { name: '青', hex: '#3B82F6' }, { name: '紺', hex: '#1E40AF' }, { name: '紫', hex: '#8B5CF6' }, { name: 'ピンク', hex: '#EC4899' }, { name: 'グレー', hex: '#6B7280' }, { name: 'ブラウン', hex: '#92400E' }, { name: 'インディゴ', hex: '#4F46E5' }, { name: 'ライム', hex: '#84CC16' }, { name: 'スカイ', hex: '#06B6D4' }, { name: 'ローズ', hex: '#F43F5E' }, { name: 'ティール', hex: '#0D9488' },
];

const DateUtils = {
  today: () => new Date(),
  startOfMonth: (date) => new Date(date.getFullYear(), date.getMonth(), 1),
  endOfMonth: (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0),
  startOfWeek: (date) => { const d = new Date(date); const day = d.getDay(); const diff = d.getDate() - day; return new Date(d.setDate(diff)); },
  endOfWeek: (date) => { const d = new Date(date); const day = d.getDay(); const diff = d.getDate() - day + 6; return new Date(d.setDate(diff)); },
  formatDate: (date) => { if (!date) return ''; const d = new Date(date); const year = d.getFullYear(); const month = String(d.getMonth() + 1).padStart(2, '0'); const day = String(d.getDate()).padStart(2, '0'); return `${year}-${month}-${day}`; },
  parseDate: (dateString) => { if (!dateString) return null; return new Date(dateString + 'T00:00:00'); },
  isSameDay: (date1, date2) => { return DateUtils.formatDate(date1) === DateUtils.formatDate(date2); },
  addDays: (date, days) => { const d = new Date(date); d.setDate(d.getDate() + days); return d; },
};

const EventEditor = ({ event, categories, onSave, onCancel, onDelete }) => {
  const [formData, setFormData] = useState(event || { title: '', startDate: DateUtils.formatDate(new Date()), startTime: '09:00', endDate: DateUtils.formatDate(new Date()), endTime: '10:00', categoryId: '', memo: '', notifications: [{ minutesBefore: 30 }, { minutesBefore: 10 }], repeat: 'none', repeatEnd: '', });
  const timeOptions = [];
  for (let h = 0; h < 24; h++) { for (let m = 0; m < 60; m += 5) { timeOptions.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`); } }
  const handleNotificationChange = (index, value) => { const newNotifications = [...formData.notifications]; newNotifications[index] = { minutesBefore: parseInt(value) }; setFormData({ ...formData, notifications: newNotifications }); };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">{event ? '予定を編集' : '新しい予定'}</h2>
            <button onClick={onCancel} className="text-gray-500 hover:text-gray-700"><X size={24} /></button>
          </div>
          <div className="space-y-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">予定名 *</label><input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="例：買い物" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">カテゴリー *</label><select value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"><option value="">選択してください</option>{categories.map((cat) => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}</select></div>
            <div className="grid grid-cols-2 gap-2"><div><label className="block text-sm font-medium text-gray-700 mb-1">開始日</label><input type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">時間</label><select value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">{timeOptions.map((time) => (<option key={time} value={time}>{time}</option>))}</select></div></div>
            <div className="grid grid-cols-2 gap-2"><div><label className="block text-sm font-medium text-gray-700 mb-1">終了日</label><input type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">時間</label><select value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">{timeOptions.map((time) => (<option key={time} value={time}>{time}</option>))}</select></div></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">メモ</label><textarea value={formData.memo} onChange={(e) => setFormData({ ...formData, memo: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="メモを入力" rows="3" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">繰り返し</label><select value={formData.repeat} onChange={(e) => setFormData({ ...formData, repeat: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"><option value="none">繰り返しなし</option><option value="weekly">毎週</option><option value="monthly">毎月</option></select></div>
            {formData.repeat !== 'none' && (<div><label className="block text-sm font-medium text-gray-700 mb-1">繰り返し終了日</label><input type="date" value={formData.repeatEnd} onChange={(e) => setFormData({ ...formData, repeatEnd: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>)}
            <div><label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1"><Bell size={16} /> 通知</label><div className="space-y-2">{[0, 1].map((index) => (<div key={index} className="flex items-center gap-2"><span className="text-sm text-gray-600 w-8">#{index + 1}</span><select value={formData.notifications[index]?.minutesBefore || 30} onChange={(e) => handleNotificationChange(index, e.target.value)} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">{[5, 10, 15, 20, 30, 60, 120].map((min) => (<option key={min} value={min}>{min}分前</option>))}</select></div>))}</div></div>
          </div>
          <div className="flex gap-2 mt-6 pt-4 border-t">
            <button onClick={() => onSave(formData)} className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 rounded-lg transition">保存</button>
            {event && (<button onClick={() => { if (confirm('この予定を削除してもよろしいですか？')) { onDelete(event.id); } }} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-2 rounded-lg transition">削除</button>)}
            <button onClick={onCancel} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 rounded-lg transition">キャンセル</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CategoryEditor = ({ categories, onAdd, onDelete, onClose }) => {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0].hex);
  const handleAdd = () => { if (newCategoryName.trim()) { onAdd({ id: Date.now().toString(), name: newCategoryName, color: selectedColor, }); setNewCategoryName(''); setSelectedColor(COLORS[0].hex); } };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">カテゴリー管理</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700"><X size={24} /></button>
          </div>
          <div className="mb-6 space-y-2 max-h-60 overflow-y-auto">
            {categories.map((cat) => (<div key={cat.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"><div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full border-2 border-gray-300" style={{ backgroundColor: cat.color }} /><span className="text-gray-800 font-medium">{cat.name}</span></div><button onClick={() => onDelete(cat.id)} className="text-red-500 hover:text-red-700"><X size={18} /></button></div>))}
          </div>
          <div className="border-t pt-4">
            <h3 className="font-semibold text-gray-800 mb-3">新しいカテゴリーを追加</h3>
            <div className="mb-3"><input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="カテゴリー名" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
            <div className="mb-4"><p className="text-sm font-medium text-gray-700 mb-2">色を選択</p><div className="grid grid-cols-5 gap-2">{COLORS.map((color) => (<button key={color.hex} onClick={() => setSelectedColor(color.hex)} className={`w-8 h-8 rounded-full border-2 transition ${selectedColor === color.hex ? 'border-gray-800 scale-110' : 'border-gray-300'}`} style={{ backgroundColor: color.hex }} title={color.name} />))}</div></div>
            <button onClick={handleAdd} className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 rounded-lg transition">追加</button>
          </div>
          <button onClick={onClose} className="w-full mt-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 rounded-lg transition">閉じる</button>
        </div>
      </div>
    </div>
  );
};

const MonthView = ({ date, events, categories, onDateClick, onEventClick, onAddEvent }) => {
  const firstDay = DateUtils.startOfMonth(date);
  const lastDay = DateUtils.endOfMonth(date);
  const startDate = DateUtils.startOfWeek(firstDay);
  const endDate = DateUtils.endOfWeek(lastDay);
  const weeks = [];
  let currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    weeks.push(week);
  }
  const getEventsForDate = (dateToCheck) => {
    return events.filter((event) => {
      const eventStart = new Date(event.startDate);
      const eventEnd = new Date(event.endDate);
      return dateToCheck >= eventStart && dateToCheck <= eventEnd;
    });
  };
  const dayNames = ['日', '月', '火', '水', '木', '金', '土'];
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map((day, i) => (<div key={day} className={`text-center font-semibold py-2 ${i === 0 ? 'text-red-500' : i === 6 ? 'text-blue-500' : 'text-gray-700'}`}>{day}</div>))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {weeks.map((week, weekIndex) => (
          week.map((dayDate, dayIndex) => {
            const isCurrentMonth = dayDate.getMonth() === date.getMonth();
            const isToday = DateUtils.isSameDay(dayDate, new Date());
            const dayEvents = getEventsForDate(dayDate);
            return (
              <div key={`${weekIndex}-${dayIndex}`} onClick={() => onDateClick(dayDate)} className={`min-h-24 border rounded-lg p-1 cursor-pointer transition hover:bg-gray-50 ${isCurrentMonth ? 'bg-white' : 'bg-gray-50'} ${isToday ? 'border-blue-500 border-2' : 'border-gray-200'}`}>
                <div className={`text-sm font-semibold mb-1 ${isCurrentMonth ? 'text-gray-900' : 'text-gray-400'}`}>{dayDate.getDate()}</div>
                <div className="space-y-1 text-xs overflow-hidden">
                  {dayEvents.slice(0, 3).map((event, i) => {
                    const category = categories.find((c) => c.id === event.categoryId);
                    const isMultiDay = !DateUtils.isSameDay(event.startDate, event.endDate);
                    return (<div key={i} onClick={(e) => { e.stopPropagation(); onEventClick(event); }} className="px-1 py-0.5 rounded truncate text-white font-medium cursor-pointer hover:opacity-80 transition" style={{ backgroundColor: category?.color || '#ccc' }} title={event.title}>{isMultiDay ? '📌 ' : ''}{event.title}</div>);
                  })}
                  {dayEvents.length > 3 && (<div className="text-gray-500 px-1">+{dayEvents.length - 3}件</div>)}
                </div>
              </div>
            );
          })
        ))}
      </div>
      <button onClick={() => onAddEvent()} className="mt-4 w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 rounded-lg flex items-center justify-center gap-2 transition"><Plus size={20} /> 予定を追加</button>
    </div>
  );
};

const WeekView = ({ date, events, categories, onEventClick, onAddEvent }) => {
  const weekStart = DateUtils.startOfWeek(date);
  const days = Array.from({ length: 7 }, (_, i) => DateUtils.addDays(weekStart, i));
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const getEventsForDate = (dateToCheck) => { return events.filter((event) => { const eventStart = new Date(event.startDate); const eventEnd = new Date(event.endDate); return dateToCheck >= eventStart && dateToCheck <= eventEnd; }); };
  const dayNames = ['日', '月', '火', '水', '木', '金', '土'];
  return (
    <div className="bg-white rounded-lg shadow overflow-auto">
      <div className="flex sticky top-0 bg-gray-50 border-b">
        <div className="w-16 flex-shrink-0 p-2 text-xs font-semibold text-gray-700 border-r"></div>
        {days.map((day, i) => {
          const isToday = DateUtils.isSameDay(day, new Date());
          return (<div key={i} className={`flex-1 p-3 text-center border-r text-sm font-semibold ${isToday ? 'bg-blue-100 text-blue-900' : 'text-gray-700'}`}><div className={dayNames[day.getDay()]}</div><div className="text-xs text-gray-600">{day.getDate()}</div></div>);
        })}
      </div>
      <div className="divide-y">
        {hours.map((hour) => (
          <div key={hour} className="flex min-h-16 border-b">
            <div className="w-16 flex-shrink-0 p-2 text-xs font-semibold text-gray-700 border-r text-center">{String(hour).padStart(2, '0')}:00</div>
            {days.map((day, i) => {
              const dayEvents = getEventsForDate(day).filter((event) => { const eventHour = parseInt(event.startTime.split(':')[0]); return eventHour === hour; });
              return (<div key={i} className="flex-1 border-r p-1 relative cursor-pointer hover:bg-gray-50 transition" onClick={() => onAddEvent(day)}>
                {dayEvents.map((event) => {
                  const category = categories.find((c) => c.id === event.categoryId);
                  return (<div key={event.id} onClick={(e) => { e.stopPropagation(); onEventClick(event); }} className="px-1 py-1 rounded mb-1 text-xs font-semibold text-white truncate hover:opacity-80 transition" style={{ backgroundColor: category?.color || '#ccc' }} title={event.title}>{event.title}</div>);
                })}
              </div>);
            })}
          </div>
        ))}
      </div>
      <button onClick={() => onAddEvent()} className="m-4 bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition"><Plus size={20} /> 予定を追加</button>
    </div>
  );
};

const DayView = ({ date, events, categories, onEventClick, onAddEvent }) => {
  const dayEvents = events.filter((event) => { const eventStart = new Date(event.startDate); const eventEnd = new Date(event.endDate); return date >= eventStart && date <= eventEnd; }).sort((a, b) => a.startTime.localeCompare(b.startTime));
  const dayNames = ['日', '月', '火', '水', '木', '金', '土'];
  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{monthNames[date.getMonth()]} {date.getDate()}日</h2>
        <p className="text-gray-600">({dayNames[date.getDay()]})</p>
      </div>
      {dayEvents.length === 0 ? (<div className="text-center py-8 text-gray-500"><p>この日の予定はありません</p></div>) : (<div className="space-y-3 mb-6">
        {dayEvents.map((event) => {
          const category = categories.find((c) => c.id === event.categoryId);
          return (<div key={event.id} onClick={() => onEventClick(event)} className="p-4 rounded-lg border-l-4 cursor-pointer hover:shadow-md transition" style={{ borderLeftColor: category?.color || '#ccc', backgroundColor: 'rgba(0,0,0,0.02)' }}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-white px-2 py-1 rounded" style={{ backgroundColor: category?.color || '#ccc' }}>{category?.name}</span>
                </div>
                <h3 className="font-bold text-gray-900 text-lg">{event.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{event.startTime} ～ {event.endTime}</p>
                {event.memo && (<p className="text-sm text-gray-700 mt-2 whitespace-pre-wrap">{event.memo}</p>)}
              </div>
            </div>
          </div>);
        })}
      </div>)}
      <button onClick={() => onAddEvent(date)} className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 rounded-lg flex items-center justify-center gap-2 transition"><Plus size={20} /> 予定を追加</button>
    </div>
  );
};

export default function FamilyCalendarApp() {
  const [userName, setUserName] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month');
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showEventEditor, setShowEventEditor] = useState(false);
  const [showCategoryEditor, setShowCategoryEditor] = useState(false);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const notificationsScheduledRef = useRef(new Set());

  useEffect(() => {
    if (!firebaseApp) {
      alert('Firebase設定が正しくありません。src/firebase-config.js を確認してください。');
      setIsInitializing(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setFirebaseReady(true);
      } else {
        signInAnonymously(auth).catch((error) => {
          console.error('Auth error:', error);
        });
      }
      setIsInitializing(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!firebaseReady) return;
    setIsSyncing(true);
    const eventsRef = ref(database, 'events');
    const unsubscribeEvents = onValue(eventsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const eventsList = Object.values(data).filter(e => e !== null);
        setEvents(eventsList);
      } else {
        setEvents([]);
      }
      setIsSyncing(false);
    });
    const categoriesRef = ref(database, 'categories');
    const unsubscribeCategories = onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const categoriesList = Object.values(data).filter(c => c !== null);
        setCategories(categoriesList);
      } else {
        setCategories([]);
      }
    });
    return () => {
      off(eventsRef);
      off(categoriesRef);
      unsubscribeEvents();
      unsubscribeCategories();
    };
  }, [firebaseReady]);

  useEffect(() => {
    events.forEach((event) => {
      event.notifications?.forEach((notification) => {
        const key = `${event.id}-${notification.minutesBefore}`;
        if (!notificationsScheduledRef.current.has(key)) {
          notificationsScheduledRef.current.add(key);
          scheduleNotification(event, notification.minutesBefore);
        }
      });
    });
  }, [events]);

  const scheduleNotification = (event, minutesBefore) => {
    const eventTime = new Date(`${event.startDate}T${event.startTime}`);
    const notificationTime = new Date(eventTime.getTime() - minutesBefore * 60 * 1000);
    const timeUntilNotification = notificationTime.getTime() - Date.now();
    if (timeUntilNotification > 0) {
      setTimeout(() => {
        showNotification(event, minutesBefore);
      }, timeUntilNotification);
    }
  };

  const showNotification = (event, minutesBefore) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(event.title, {
        body: `${minutesBefore}分後に開始します`,
        icon: '📅',
      });
    }
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200]);
    }
  };

  const handleLogin = (name) => {
    if (name.trim()) {
      setUserName(name);
      setIsLoggedIn(true);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserName('');
  };

  const handleAddEvent = (date = currentDate) => {
    setEditingEvent({
      id: null,
      title: '',
      startDate: DateUtils.formatDate(date),
      startTime: '09:00',
      endDate: DateUtils.formatDate(date),
      endTime: '10:00',
      categoryId: categories[0]?.id || '',
      memo: '',
      notifications: [
        { minutesBefore: 30 },
        { minutesBefore: 10 }
      ],
      repeat: 'none',
      repeatEnd: '',
    });
    setShowEventEditor(true);
  };

  const handleSaveEvent = async (eventData) => {
    if (!eventData.title || !eventData.categoryId) {
      alert('予定名とカテゴリーは必須です');
      return;
    }
    try {
      const eventsToAdd = eventData.repeat !== 'none' 
        ? generateRepeatingEvents(eventData)
        : [eventData];
      if (editingEvent?.id) {
        const updateData = {};
        updateData[`events/${editingEvent.id}`] = eventsToAdd[0];
        await update(ref(database), updateData);
      } else {
        const updateData = {};
        eventsToAdd.forEach((event) => {
          const eventId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
          updateData[`events/${eventId}`] = { ...event, id: eventId };
        });
        await update(ref(database), updateData);
      }
      setShowEventEditor(false);
      setEditingEvent(null);
    } catch (error) {
      console.error('Error saving event:', error);
      alert('予定の保存に失敗しました');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (confirm('この予定を削除してもよろしいですか？')) {
      try {
        await remove(ref(database, `events/${eventId}`));
      } catch (error) {
        console.error('Error deleting event:', error);
        alert('予定の削除に失敗しました');
      }
    }
  };

  const generateRepeatingEvents = (eventData) => {
    const events = [{ ...eventData, id: Date.now().toString() }];
    const startDate = new Date(eventData.startDate);
    const endDate = eventData.repeatEnd ? new Date(eventData.repeatEnd) : new Date(startDate.getFullYear() + 1, startDate.getMonth(), startDate.getDate());
    let currentDate = new Date(startDate);
    const increment = eventData.repeat === 'weekly' ? 7 : 30;
    while (currentDate <= endDate) {
      currentDate = new Date(currentDate.getTime() + increment * 24 * 60 * 60 * 1000);
      if (currentDate <= endDate) {
        const duration = new Date(eventData.endDate) - new Date(eventData.startDate);
        const newEndDate = new Date(currentDate.getTime() + duration);
        events.push({
          ...eventData,
          id: (Date.now() + events.length).toString(),
          startDate: DateUtils.formatDate(currentDate),
          endDate: DateUtils.formatDate(newEndDate),
        });
      }
    }
    return events;
  };

  const handleCopyShareUrl = () => {
    const currentUrl = window.location.href.split('?')[0];
    navigator.clipboard.writeText(currentUrl);
    alert('リンクをコピーしました！');
  };

  const handleAddCategory = async (category) => {
    try {
      const categoryId = Date.now().toString();
      await update(ref(database), {
        [`categories/${categoryId}`]: { ...category, id: categoryId }
      });
    } catch (error) {
      console.error('Error adding category:', error);
      alert('カテゴリーの追加に失敗しました');
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (confirm('このカテゴリーを削除してもよろしいですか？')) {
      try {
        await remove(ref(database, `categories/${categoryId}`));
      } catch (error) {
        console.error('Error deleting category:', error);
        alert('カテゴリーの削除に失敗しました');
      }
    }
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader className="animate-spin mx-auto mb-4" size={40} />
          <p className="text-gray-600 text-lg">初期化中...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">📅</div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">ファミリーカレンダー</h1>
            <p className="text-gray-600">家族と予定をリアルタイムで共有</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">名前を入力</label>
              <input
                type="text"
                id="userName"
                placeholder="例：ばぶ"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleLogin(e.target.value);
                  }
                }}
              />
            </div>
            <button
              onClick={() => {
                const input = document.getElementById('userName');
                handleLogin(input.value);
              }}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-lg transition text-lg"
            >
              はじめる
            </button>
            <div className="text-center text-sm text-gray-600 pt-4 border-t">
              <p className="mb-2">妻さんもこのリンクにアクセスして、名前を入力してください</p>
              <p className="text-xs text-gray-500">別のデバイスでアクセスしても、予定がリアルタイムで同期されます</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="text-3xl">📅</div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">ファミリーカレンダー</h1>
                <p className="text-sm text-gray-600">
                  ユーザー: {userName}
                  {isSyncing && <span className="ml-2 inline-block animate-pulse">同期中...</span>}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleCopyShareUrl}
                className="bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition"
              >
                <Share2 size={18} /> 共有
              </button>
              <button
                onClick={() => setShowCategoryEditor(true)}
                className="bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-2 px-4 rounded-lg transition"
              >
                カテゴリー
              </button>
              <button
                onClick={handleLogout}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition"
              >
                <LogOut size={18} /> ログアウト
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentDate(DateUtils.addDays(currentDate, -1))}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="text-lg font-semibold text-gray-900 min-w-40 text-center">
                {currentDate.getFullYear()}年 {currentDate.getMonth() + 1}月
              </div>
              <button
                onClick={() => setCurrentDate(DateUtils.addDays(currentDate, 1))}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <ChevronRight size={20} />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="ml-2 bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition"
              >
                今日
              </button>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('month')}
                className={`font-medium py-2 px-4 rounded-lg transition ${
                  viewMode === 'month'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                月
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`font-medium py-2 px-4 rounded-lg transition ${
                  viewMode === 'week'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                週
              </button>
              <button
                onClick={() => setViewMode('day')}
                className={`font-medium py-2 px-4 rounded-lg transition ${
                  viewMode === 'day'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                日
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6">
        {viewMode === 'month' && (
          <MonthView
            date={currentDate}
            events={events}
            categories={categories}
            onDateClick={(date) => {
              setCurrentDate(date);
              setViewMode('day');
            }}
            onEventClick={(event) => {
              setEditingEvent(event);
              setShowEventEditor(true);
            }}
            onAddEvent={() => handleAddEvent()}
          />
        )}
        {viewMode === 'week' && (
          <WeekView
            date={currentDate}
            events={events}
            categories={categories}
            onEventClick={(event) => {
              setEditingEvent(event);
              setShowEventEditor(true);
            }}
            onAddEvent={(date) => handleAddEvent(date)}
          />
        )}
        {viewMode === 'day' && (
          <DayView
            date={currentDate}
            events={events}
            categories={categories}
            onEventClick={(event) => {
              setEditingEvent(event);
              setShowEventEditor(true);
            }}
            onAddEvent={(date) => handleAddEvent(date)}
          />
        )}
      </main>
      {showEventEditor && (
        <EventEditor
          event={editingEvent}
          categories={categories}
          onSave={handleSaveEvent}
          onCancel={() => {
            setShowEventEditor(false);
            setEditingEvent(null);
          }}
          onDelete={handleDeleteEvent}
        />
      )}
      {showCategoryEditor && (
        <CategoryEditor
          categories={categories}
          onAdd={handleAddCategory}
          onDelete={handleDeleteCategory}
          onClose={() => setShowCategoryEditor(false)}
        />
      )}
    </div>
  );
}
