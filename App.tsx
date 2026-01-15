
import React, { useState, useEffect, useRef } from 'react';
import { UserRole, UserProfile, SchoolRecord, Homework, AppData, StudentEntry, RecordType, ChatMessage } from './types';
import { saveUser, getUser, clearUser, saveData, getData } from './services/storageService';
import { Layout } from './components/Layout';
import { SUBJECTS } from './constants';
import { GoogleGenAI } from '@google/genai';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [appData, setAppData] = useState<AppData>({ records: [], homework: [], students: [], messages: [] });
  const [isReady, setIsReady] = useState(false);

  // Auth States
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    schoolName: '',
    className: '',
    password: ''
  });

  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const savedUser = getUser();
    const savedData = getData();
    if (savedUser) setUser(savedUser);
    setAppData(savedData);
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (isReady) {
      saveData(appData);
    }
  }, [appData, isReady]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    
    const newUser: UserProfile = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      schoolName: formData.schoolName.trim().toLowerCase(),
      className: formData.className.trim().toLowerCase(),
      role: selectedRole,
      password: selectedRole === UserRole.TEACHER ? formData.password : undefined
    };
    
    setUser(newUser);
    saveUser(newUser);
  };

  const handleLogout = () => {
    setUser(null);
    clearUser();
    setFormData({ firstName: '', lastName: '', schoolName: '', className: '', password: '' });
    setSelectedRole(null);
  };

  const addStudent = (fullName: string) => {
    const trimmedName = fullName.trim();
    const newStudent: StudentEntry = {
      id: Math.random().toString(36).substr(2, 9),
      fullName: trimmedName,
      schoolName: user?.schoolName || '',
      className: user?.className || ''
    };
    setAppData(prev => ({ ...prev, students: [...prev.students, newStudent] }));
  };

  const deleteStudent = (id: string) => {
    setAppData(prev => ({ ...prev, students: prev.students.filter(s => s.id !== id) }));
  };

  const addRecord = (studentName: string, subject: string, type: RecordType, value?: number, comment?: string) => {
    const newRecord: SchoolRecord = {
      id: Math.random().toString(36).substr(2, 9),
      studentId: `${studentName.trim()}_${user?.className}_${user?.schoolName}`.toLowerCase(),
      subject,
      type,
      value,
      comment: comment?.trim(),
      date: new Date().toLocaleDateString('ru-RU')
    };
    setAppData(prev => ({ ...prev, records: [...prev.records, newRecord] }));
  };

  const updateRecord = (id: string, updates: Partial<SchoolRecord>) => {
    setAppData(prev => ({
      ...prev,
      records: prev.records.map(r => r.id === id ? { ...r, ...updates } : r)
    }));
  };

  const deleteRecord = (id: string) => {
    setAppData(prev => ({ ...prev, records: prev.records.filter(r => r.id !== id) }));
  };

  const addHomework = (subject: string, description: string, deadline: string) => {
    const newHW: Homework = {
      id: Math.random().toString(36).substr(2, 9),
      schoolName: user?.schoolName || '',
      className: user?.className || '',
      subject,
      description: description.trim(),
      deadline
    };
    setAppData(prev => ({ ...prev, homework: [...prev.homework, newHW] }));
  };

  const deleteHomework = (id: string) => {
    setAppData(prev => ({ ...prev, homework: prev.homework.filter(h => h.id !== id) }));
  };

  const addMessage = (text: string) => {
    if (!user) return;
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      schoolName: user.schoolName,
      className: user.className,
      senderName: `${user.firstName} ${user.lastName}`,
      senderRole: user.role,
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    };
    setAppData(prev => ({ ...prev, messages: [...(prev.messages || []), newMessage] }));
  };

  const generateAIHomework = async (subject: string) => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Придумай одно интересное практическое домашнее задание для школьников по предмету "${subject}".`,
      });
      const text = response.text || "Выполнить задания в учебнике.";
      const today = new Date();
      today.setDate(today.getDate() + 7);
      const deadline = today.toISOString().split('T')[0];
      addHomework(subject, text, deadline);
    } catch (e) {
      alert("AI Error. Try manually.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-200 rounded-full blur-3xl opacity-30 -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-fuchsia-200 rounded-full blur-3xl opacity-30 -ml-48 -mb-48"></div>

        <div className="w-full max-w-xl glass p-10 rounded-[2.5rem] shadow-2xl relative z-10 border border-white">
          <div className="flex flex-col items-center mb-10">
            <div className="w-20 h-20 bg-gradient-to-tr from-violet-600 to-fuchsia-600 rounded-3xl flex items-center justify-center text-white mb-6 shadow-xl shadow-violet-200 animate-bounce-slow">
              <i className="fas fa-shield-halved text-4xl"></i>
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight text-center">SchoolSync Hub</h1>
            <p className="text-slate-500 font-medium mt-2">Ваша цифровая школьная экосистема</p>
          </div>

          {!selectedRole ? (
            <div className="space-y-4">
              <button 
                onClick={() => setSelectedRole(UserRole.TEACHER)}
                className="w-full group flex items-center justify-between p-6 bg-white border border-slate-200 rounded-3xl hover:border-violet-500 hover:ring-4 hover:ring-violet-50 transition-all duration-500"
              >
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center text-violet-600 group-hover:bg-violet-600 group-hover:text-white transition-all duration-300">
                    <i className="fas fa-user-tie text-2xl"></i>
                  </div>
                  <div className="text-left">
                    <p className="text-lg font-extrabold text-slate-900">Учитель</p>
                    <p className="text-sm font-medium text-slate-500">Управление журналом и классом</p>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-violet-600 group-hover:text-white transition-all">
                  <i className="fas fa-arrow-right"></i>
                </div>
              </button>

              <button 
                onClick={() => setSelectedRole(UserRole.STUDENT)}
                className="w-full group flex items-center justify-between p-6 bg-white border border-slate-200 rounded-3xl hover:border-fuchsia-500 hover:ring-4 hover:ring-fuchsia-50 transition-all duration-500"
              >
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 bg-fuchsia-100 rounded-2xl flex items-center justify-center text-fuchsia-600 group-hover:bg-fuchsia-600 group-hover:text-white transition-all duration-300">
                    <i className="fas fa-user-graduate text-2xl"></i>
                  </div>
                  <div className="text-left">
                    <p className="text-lg font-extrabold text-slate-900">Ученик</p>
                    <p className="text-sm font-medium text-slate-500">Просмотр оценок и заданий</p>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-fuchsia-600 group-hover:text-white transition-all">
                  <i className="fas fa-arrow-right"></i>
                </div>
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="flex items-center gap-4 mb-4">
                <button type="button" onClick={() => setSelectedRole(null)} className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 transition-colors">
                  <i className="fas fa-arrow-left"></i>
                </button>
                <span className="text-sm font-black uppercase tracking-widest text-violet-600">
                  {selectedRole === UserRole.TEACHER ? 'Вход для Учителя' : 'Вход для Ученика'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Имя</label>
                  <input required className="w-full px-5 py-4 bg-slate-100/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-violet-500/20 focus:bg-white transition-all" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Фамилия</label>
                  <input required className="w-full px-5 py-4 bg-slate-100/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-violet-500/20 focus:bg-white transition-all" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase ml-1">Школа</label>
                <input required className="w-full px-5 py-4 bg-slate-100/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-violet-500/20 focus:bg-white transition-all" value={formData.schoolName} onChange={e => setFormData({...formData, schoolName: e.target.value})} />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase ml-1">Класс</label>
                <input required className="w-full px-5 py-4 bg-slate-100/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-violet-500/20 focus:bg-white transition-all" value={formData.className} onChange={e => setFormData({...formData, className: e.target.value})} />
              </div>

              {selectedRole === UserRole.TEACHER && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Пароль</label>
                  <input required type="password" className="w-full px-5 py-4 bg-slate-100/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-violet-500/20 focus:bg-white transition-all" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                </div>
              )}

              <button type="submit" className="w-full py-5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-black rounded-2xl shadow-xl shadow-violet-200 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 uppercase tracking-widest text-sm">
                Продолжить
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <Layout user={user} onLogout={handleLogout}>
      {user.role === UserRole.TEACHER ? (
        <TeacherDashboard 
          user={user} 
          appData={appData} 
          onAddRecord={addRecord} 
          onUpdateRecord={updateRecord}
          onDeleteRecord={deleteRecord}
          onAddHomework={addHomework} 
          onDeleteHomework={deleteHomework}
          onGenerateAI={generateAIHomework}
          onAddStudent={addStudent}
          onDeleteStudent={deleteStudent}
          onSendMessage={addMessage}
          isGenerating={isGenerating}
        />
      ) : (
        <StudentDashboard 
          user={user} 
          appData={appData} 
          onSendMessage={addMessage}
        />
      )}
    </Layout>
  );
};

// --- Common Components ---

const ChatBoard: React.FC<{ messages: ChatMessage[], onSendMessage: (text: string) => void, user: UserProfile }> = ({ messages, onSendMessage, user }) => {
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  const filteredMessages = messages.filter(m => m.schoolName === user.schoolName && m.className === user.className);

  return (
    <section className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 flex flex-col h-[600px]">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
            <i className="fas fa-comments"></i>
          </span>
          Чат класса
        </h2>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Онлайн {filteredMessages.length > 0 ? '●' : '○'}</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2 mb-6 custom-scrollbar">
        {filteredMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
            <i className="fas fa-message text-4xl mb-2"></i>
            <p className="text-xs font-bold uppercase">Начните общение</p>
          </div>
        ) : (
          filteredMessages.map(m => (
            <div key={m.id} className={`flex flex-col ${m.senderName === `${user.firstName} ${user.lastName}` ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold text-slate-400">{m.senderName}</span>
                {m.senderRole === UserRole.TEACHER && (
                  <span className="px-1.5 py-0.5 bg-violet-100 text-violet-600 text-[8px] font-black rounded uppercase">Учитель</span>
                )}
              </div>
              <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm font-medium shadow-sm ${
                m.senderName === `${user.firstName} ${user.lastName}` 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-slate-100 text-slate-700 rounded-tl-none'
              }`}>
                {m.text}
              </div>
              <span className="text-[9px] text-slate-300 mt-1">{m.timestamp}</span>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input 
          type="text" 
          placeholder="Написать сообщение..." 
          className="flex-1 px-5 py-3 bg-slate-50 border-none rounded-2xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
          value={inputText}
          onChange={e => setInputText(e.target.value)}
        />
        <button 
          type="submit"
          className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
        >
          <i className="fas fa-paper-plane"></i>
        </button>
      </form>
    </section>
  );
};

// --- Teacher Components ---

const TeacherDashboard: React.FC<any> = ({ 
  user, appData, onAddRecord, onUpdateRecord, onDeleteRecord, onAddHomework, onDeleteHomework, onGenerateAI, onAddStudent, onDeleteStudent, onSendMessage, isGenerating 
}) => {
  const [selectedStudentName, setSelectedStudentName] = useState('');
  const [newStudentInput, setNewStudentInput] = useState('');
  const [recordType, setRecordType] = useState<RecordType>('grade');
  const [gradeValue, setGradeValue] = useState(5);
  const [recordComment, setRecordComment] = useState('');
  const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0]);
  const [hwDescription, setHwDescription] = useState('');
  const [hwDeadline, setHwDeadline] = useState('');
  const [hwSubject, setHwSubject] = useState(SUBJECTS[0]);

  const myStudents = appData.students.filter((s: any) => s.schoolName === user.schoolName && s.className === user.className);
  const myHomework = appData.homework.filter((h: any) => h.schoolName === user.schoolName && h.className === user.className);
  const myRecords = appData.records.filter((r: any) => r.studentId.includes(`_${user.className}_${user.schoolName}`.toLowerCase()));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      
      {/* Sidebar: Chat & Students */}
      <div className="xl:col-span-4 space-y-8">
        
        <ChatBoard messages={appData.messages || []} onSendMessage={onSendMessage} user={user} />

        {/* Class Roster */}
        <section className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center">
                <i className="fas fa-users-viewfinder"></i>
              </span>
              Класс {user.className.toUpperCase()}
            </h2>
          </div>

          <div className="flex gap-2 mb-6">
            <input 
              type="text" 
              placeholder="ФИО Ученика..."
              className="flex-1 px-4 py-3 bg-slate-50 border-none rounded-2xl text-sm focus:ring-4 focus:ring-violet-500/10 transition-all outline-none"
              value={newStudentInput}
              onChange={e => setNewStudentInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && newStudentInput && (onAddStudent(newStudentInput), setNewStudentInput(''))}
            />
            <button 
              onClick={() => { if(newStudentInput) { onAddStudent(newStudentInput); setNewStudentInput(''); } }}
              className="w-12 h-12 bg-violet-600 text-white rounded-2xl flex items-center justify-center hover:bg-violet-700 transition-all shadow-lg active:scale-95"
            >
              <i className="fas fa-plus"></i>
            </button>
          </div>

          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
            {myStudents.map((s: any) => (
              <div key={s.id} className="group flex items-center justify-between p-3 bg-slate-50/50 rounded-2xl hover:bg-white transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[10px] font-black text-slate-400">
                    {s.fullName.charAt(0)}
                  </div>
                  <span className="text-sm font-bold text-slate-700">{s.fullName}</span>
                </div>
                <button onClick={() => onDeleteStudent(s.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all">
                  <i className="fas fa-trash-can text-xs"></i>
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Main Content: Records & Homework */}
      <div className="xl:col-span-8 space-y-8">
        
        {/* Record Input */}
        <section className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
          <div className="relative z-10">
            <h2 className="text-2xl font-black mb-8 flex items-center gap-4">
              <span className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                <i className="fas fa-plus text-violet-400"></i>
              </span>
              Новая запись в журнал
            </h2>

            <div className="flex flex-wrap gap-3 mb-8">
              {(['grade', 'absence', 'no_homework', 'remark'] as RecordType[]).map(t => (
                <button
                  key={t}
                  onClick={() => setRecordType(t)}
                  className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest border transition-all ${
                    recordType === t ? 'bg-white text-slate-900 border-white shadow-lg shadow-white/5' : 'bg-transparent text-white/60 border-white/10 hover:border-white/40'
                  }`}
                >
                  {t === 'grade' ? 'Оценка' : t === 'absence' ? 'Прогул' : t === 'no_homework' ? 'Без ДЗ' : 'Замечание'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-white/40 ml-2">Ученик</label>
                <select className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm focus:bg-white/10 transition-all" value={selectedStudentName} onChange={e => setSelectedStudentName(e.target.value)}>
                  <option value="" className="bg-slate-900">Выбрать...</option>
                  {myStudents.map((s: any) => <option key={s.id} value={s.fullName} className="bg-slate-900">{s.fullName}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-white/40 ml-2">Предмет</label>
                <select className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm focus:bg-white/10 transition-all" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                  {SUBJECTS.map(s => <option key={s} value={s} className="bg-slate-900">{s}</option>)}
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-white/40 ml-2">Балл (если оценка)</label>
                <div className="flex gap-2">
                  {[2, 3, 4, 5].map(v => (
                    <button 
                      key={v} 
                      disabled={recordType !== 'grade'}
                      onClick={() => setGradeValue(v)} 
                      className={`flex-1 py-4 rounded-2xl font-black text-lg border transition-all ${
                        recordType === 'grade' 
                        ? (gradeValue === v ? 'bg-violet-600 border-violet-600 text-white' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10')
                        : 'bg-white/5 border-white/5 text-white/10 cursor-not-allowed'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <label className="text-[10px] font-black uppercase text-white/40 ml-2">Описание / За что (комментарий)</label>
              <input 
                type="text" 
                className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm outline-none focus:bg-white/10 transition-all" 
                placeholder={recordType === 'grade' ? 'Напр. Работа на уроке / Самостоятельная' : 'Напр. Забыл тетрадь / Без причины'} 
                value={recordComment} 
                onChange={e => setRecordComment(e.target.value)} 
              />
            </div>

            <button 
              onClick={() => {
                if(!selectedStudentName) return alert("Выберите ученика");
                onAddRecord(selectedStudentName, selectedSubject, recordType, recordType === 'grade' ? gradeValue : undefined, recordComment);
                setRecordComment('');
              }}
              className="mt-8 px-10 py-5 bg-violet-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-violet-500 shadow-xl transition-all active:scale-95"
            >
              Внести запись
            </button>
          </div>
        </section>

        {/* History Table */}
        <section className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8 px-4">
            <h2 className="text-2xl font-black text-slate-900">Журнал за сегодня</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-50">
                  <th className="pb-6 text-left pl-4">Дата</th>
                  <th className="pb-6 text-left">Ученик</th>
                  <th className="pb-6 text-left">Предмет</th>
                  <th className="pb-6 text-center">Запись</th>
                  <th className="pb-6 text-right pr-4">Действие</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {myRecords.slice(-10).reverse().map((r: any) => (
                  <tr key={r.id} className="group hover:bg-slate-50/50 transition-all">
                    <td className="py-5 pl-4 text-xs font-bold text-slate-400">{r.date.split('.')[0]}.{r.date.split('.')[1]}</td>
                    <td className="py-5 font-bold text-slate-900 capitalize">{r.studentId.split('_')[0]}</td>
                    <td className="py-5">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-500">{r.subject}</span>
                        {r.comment && <span className="text-[10px] text-slate-400 italic">"{r.comment}"</span>}
                      </div>
                    </td>
                    <td className="py-5 text-center">
                      {r.type === 'grade' ? (
                        <span className={`inline-block w-8 h-8 rounded-lg font-black text-sm flex items-center justify-center grade-${r.value}`}>
                          {r.value}
                        </span>
                      ) : (
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                          r.type === 'absence' ? 'bg-red-50 text-red-600' : 
                          r.type === 'no_homework' ? 'bg-amber-50 text-amber-600' : 'bg-orange-50 text-orange-600'
                        }`}>
                          {r.type === 'absence' ? 'П' : r.type === 'no_homework' ? 'Б/ДЗ' : 'З'}
                        </span>
                      )}
                    </td>
                    <td className="py-5 text-right pr-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => onDeleteRecord(r.id)} className="text-slate-300 hover:text-red-500 p-2">
                        <i className="fas fa-trash-alt text-xs"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Homework Section */}
        <section className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <i className="fas fa-feather-pointed"></i>
              </span>
              Мои задания ({user.className.toUpperCase()})
            </h2>
            <button 
              disabled={isGenerating}
              onClick={() => onGenerateAI(hwSubject)}
              className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black uppercase hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-2"
            >
              {isGenerating ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-sparkles"></i>}
              AI Идея
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <select className="px-4 py-3 bg-slate-50 rounded-2xl border-none text-sm" value={hwSubject} onChange={e => setHwSubject(e.target.value)}>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <input type="date" className="px-4 py-3 bg-slate-50 rounded-2xl border-none text-sm" value={hwDeadline} onChange={e => setHwDeadline(e.target.value)} />
              </div>
              <textarea 
                rows={3} 
                className="w-full px-4 py-3 bg-slate-50 rounded-2xl border-none text-sm resize-none" 
                placeholder="Текст задания..." 
                value={hwDescription}
                onChange={e => setHwDescription(e.target.value)}
              />
              <button 
                onClick={() => { if(hwDescription && hwDeadline) { onAddHomework(hwSubject, hwDescription, hwDeadline); setHwDescription(''); } }}
                className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-sm uppercase shadow-lg hover:bg-emerald-700 transition-all active:scale-95"
              >
                Опубликовать
              </button>
            </div>
            
            <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar border-l border-slate-50 pl-4">
              {myHomework.map((hw: any) => (
                <div key={hw.id} className="p-4 bg-slate-50 rounded-2xl group relative border border-transparent hover:border-emerald-100 transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[9px] font-black uppercase text-emerald-600">{hw.subject} • {hw.deadline}</span>
                    <button onClick={() => onDeleteHomework(hw.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500"><i className="fas fa-times"></i></button>
                  </div>
                  <p className="text-xs font-bold text-slate-700 leading-relaxed">{hw.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

// --- Student Components ---

const StudentDashboard: React.FC<any> = ({ user, appData, onSendMessage }) => {
  const studentKey = `${user.firstName} ${user.lastName}_${user.className}_${user.schoolName}`.toLowerCase();
  const myRecords = (appData.records || []).filter((r: any) => r.studentId === studentKey);
  const myGrades = myRecords.filter((r: any) => r.type === 'grade');
  const myHomework = (appData.homework || []).filter((h: any) => 
    h.schoolName.toLowerCase() === user.schoolName.toLowerCase() && 
    h.className.toLowerCase() === user.className.toLowerCase()
  );

  const avgScore = myGrades.length > 0 ? (myGrades.reduce((a: any, b: any) => a + (b.value || 0), 0) / myGrades.length).toFixed(2) : '0.00';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      
      {/* Left Board: Stats & Grades */}
      <div className="xl:col-span-8 space-y-8">
        
        {/* Hero */}
        <div className="bg-slate-900 rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl flex flex-col justify-between h-[350px]">
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-violet-600/30 rounded-full blur-3xl -mb-40 -mr-40"></div>
          <div className="relative z-10">
            <h2 className="text-5xl font-black mb-2 tracking-tight">Привет, {user.firstName}!</h2>
            <p className="text-slate-400 font-bold mb-10 uppercase tracking-widest text-xs">Твой класс: {user.className} • Школа: {user.schoolName}</p>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
               <div className="space-y-1">
                 <p className="text-[10px] font-black uppercase text-slate-500">Средний балл</p>
                 <p className="text-4xl font-black text-violet-400">{avgScore}</p>
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] font-black uppercase text-slate-500">Оценок</p>
                 <p className="text-4xl font-black">{myGrades.length}</p>
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] font-black uppercase text-slate-500">Прогулов</p>
                 <p className="text-4xl font-black text-red-400">{myRecords.filter((r: any) => r.type === 'absence').length}</p>
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] font-black uppercase text-slate-500">Замечаний</p>
                 <p className="text-4xl font-black text-orange-400">{myRecords.filter((r: any) => r.type === 'remark').length}</p>
               </div>
            </div>
          </div>
        </div>

        {/* Grades */}
        <section className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
          <div className="flex items-center gap-4 mb-10 px-4">
             <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
               <i className="fas fa-list-check"></i>
             </div>
             <h2 className="text-2xl font-black text-slate-900">Дневник успеваемости</h2>
          </div>

          <div className="space-y-4">
            {SUBJECTS.filter(s => myRecords.some((r: any) => r.subject === s)).map(subject => {
              const subjectRecs = myRecords.filter((r: any) => r.subject === subject);
              const subjectGrades = subjectRecs.filter((r: any) => r.type === 'grade');
              const sAvg = subjectGrades.length > 0 ? (subjectGrades.reduce((a: any, b: any) => a + (b.value || 0), 0) / subjectGrades.length).toFixed(1) : '-';

              return (
                <div key={subject} className="flex flex-col sm:flex-row items-center justify-between p-6 bg-slate-50 rounded-3xl hover:bg-white transition-all gap-6">
                  <div className="flex items-center gap-4 min-w-[150px]">
                    <div className="w-2 h-10 bg-violet-600 rounded-full"></div>
                    <div>
                      <h4 className="font-extrabold text-slate-900">{subject}</h4>
                      <p className="text-[10px] font-black uppercase text-slate-400">Средний: {sAvg}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center sm:justify-end flex-1">
                    {subjectRecs.map((r: any) => (
                      <div key={r.id} className="group relative">
                        <span className={`w-10 h-10 flex items-center justify-center rounded-xl font-black text-sm border-2 transition-all hover:scale-110 cursor-help ${
                          r.type === 'grade' ? `grade-${r.value} border-transparent` : 
                          r.type === 'absence' ? 'bg-red-50 text-red-600 border-red-100' :
                          r.type === 'no_homework' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-orange-50 text-orange-600 border-orange-100'
                        }`}>
                          {r.type === 'grade' ? r.value : r.type === 'absence' ? 'П' : r.type === 'no_homework' ? 'Б' : 'З'}
                        </span>
                        {r.comment && (
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 text-white text-[10px] rounded-xl font-bold opacity-0 group-hover:opacity-100 pointer-events-none transition-all z-20 shadow-xl max-w-[200px] text-center whitespace-normal">
                            {r.comment}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {myRecords.length === 0 && <div className="p-12 text-center text-slate-400 italic">Пока пусто. Учись на пятерки!</div>}
          </div>
        </section>
      </div>

      {/* Right Column: Chat & Homework */}
      <div className="xl:col-span-4 space-y-8">
        
        <ChatBoard messages={appData.messages || []} onSendMessage={onSendMessage} user={user} />

        {/* Homework Column */}
        <div className="bg-emerald-600 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
          <h2 className="text-2xl font-black mb-6 flex items-center gap-3"><i className="fas fa-book-open"></i> Домашнее ДЗ</h2>
          <div className="space-y-6">
            {myHomework.map((hw: any) => (
              <div key={hw.id} className="p-5 bg-white/10 border border-white/10 rounded-2xl hover:bg-white/20 transition-all">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest">{hw.subject}</span>
                  <span className="text-[10px] font-bold text-white/60">{hw.deadline}</span>
                </div>
                <p className="text-sm font-bold text-white leading-relaxed">{hw.description}</p>
              </div>
            ))}
            {myHomework.length === 0 && <p className="text-white/60 text-sm italic">Заданий пока нет!</p>}
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;
