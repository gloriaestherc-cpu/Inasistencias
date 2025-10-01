import React from 'react';
import { useState, useEffect, useCallback } from 'react';
import type { User, Student, Absence, AppView } from './types';
import { MailIcon, LockClosedIcon, UserCircleIcon } from './components/icons';
import Header from './components/Header';
import StudentCard from './components/StudentCard';
import AbsenceModal from './components/AbsenceModal';
import EditStudentModal from './components/EditStudentModal';

// --- MOCK DATA ---
const INITIAL_STUDENTS: Student[] = [
  { id: 's1', name: 'Alice Johnson', grade: 5, avatarUrl: 'https://picsum.photos/seed/s1/200' },
  { id: 's2', name: 'Ben Carter', grade: 5, avatarUrl: 'https://picsum.photos/seed/s2/200' },
  { id: 's3', name: 'Chloe Davis', grade: 4, avatarUrl: 'https://picsum.photos/seed/s3/200' },
  { id: 's4', name: 'David Evans', grade: 4, avatarUrl: 'https://picsum.photos/seed/s4/200' },
  { id: 's5', name: 'Emily Frank', grade: 5, avatarUrl: 'https://picsum.photos/seed/s5/200' },
  { id: 's6', name: 'George Harris', grade: 3, avatarUrl: 'https://picsum.photos/seed/s6/200' },
];

// --- AUTH/LOGIN/REGISTER VIEW ---
const AuthForm: React.FC<{
  view: 'login' | 'register';
  setView: (view: AppView) => void;
  onAuthSuccess: (user: User) => void;
}> = ({ view, setView, onAuthSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');

    if (view === 'register') {
      if (users.find(u => u.email === email)) {
        setError('An account with this email already exists.');
        return;
      }
      const newUser: User = { id: crypto.randomUUID(), email, passwordHash: password }; // Hashing is omitted for simplicity
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      onAuthSuccess(newUser);
    } else { // Login
      const user = users.find(u => u.email === email && u.passwordHash === password);
      if (user) {
        onAuthSuccess(user);
      } else {
        setError('Invalid email or password.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white shadow-xl rounded-2xl">
        <div className="text-center">
            <UserCircleIcon className="mx-auto h-12 w-12 text-sky-600" />
            <h2 className="mt-6 text-3xl font-extrabold text-slate-900">
            {view === 'login' ? 'Sign in to your account' : 'Create a new account'}
            </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && <p className="text-sm text-red-600 bg-red-100 p-3 rounded-lg text-center">{error}</p>}
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email-address" className="sr-only">Email address</label>
              <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <MailIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    id="email-address" name="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)}
                    className="appearance-none rounded-none relative block w-full px-3 py-3 pl-10 border border-slate-300 placeholder-slate-500 text-slate-900 rounded-t-md focus:outline-none focus:ring-sky-500 focus:border-sky-500 focus:z-10 sm:text-sm"
                    placeholder="Email address"
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
               <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <LockClosedIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    id="password" name="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)}
                    className="appearance-none rounded-none relative block w-full px-3 py-3 pl-10 border border-slate-300 placeholder-slate-500 text-slate-900 rounded-b-md focus:outline-none focus:ring-sky-500 focus:border-sky-500 focus:z-10 sm:text-sm"
                    placeholder="Password"
                />
              </div>
            </div>
          </div>

          <div>
            <button type="submit" className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500">
              {view === 'login' ? 'Sign in' : 'Register'}
            </button>
          </div>
        </form>
        <p className="mt-2 text-center text-sm text-slate-600">
          {view === 'login' ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setView(view === 'login' ? 'register' : 'login')} className="font-medium text-sky-600 hover:text-sky-500">
            {view === 'login' ? 'Register here' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
};


// --- DASHBOARD VIEW ---
const Dashboard: React.FC<{ user: User }> = ({ user }) => {
    const [students, setStudents] = useState<Student[]>(() => {
        const savedStudents = localStorage.getItem('students');
        if (savedStudents) {
            return JSON.parse(savedStudents);
        }
        localStorage.setItem('students', JSON.stringify(INITIAL_STUDENTS));
        return INITIAL_STUDENTS;
    });
    const [absences, setAbsences] = useState<Absence[]>(() => {
        const saved = localStorage.getItem('absences');
        return saved ? JSON.parse(saved) : [];
    });
    
    const [isAbsenceModalOpen, setIsAbsenceModalOpen] = useState(false);
    const [selectedStudentForAbsence, setSelectedStudentForAbsence] = useState<Student | null>(null);

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedStudentForEdit, setSelectedStudentForEdit] = useState<Student | null>(null);

    useEffect(() => {
        localStorage.setItem('students', JSON.stringify(students));
    }, [students]);
    
    useEffect(() => {
        localStorage.setItem('absences', JSON.stringify(absences));
    }, [absences]);
    
    const handleOpenAbsenceModal = (student: Student) => {
        setSelectedStudentForAbsence(student);
        setIsAbsenceModalOpen(true);
    };

    const handleCloseAbsenceModal = () => {
        setIsAbsenceModalOpen(false);
        setSelectedStudentForAbsence(null);
    };

    const handleSaveAbsence = (date: string, reason: string) => {
        if (!selectedStudentForAbsence) return;
        
        const newAbsence: Absence = {
            id: crypto.randomUUID(),
            studentId: selectedStudentForAbsence.id,
            date,
            reason,
            recordedBy: user.email,
        };
        
        setAbsences(prev => [...prev, newAbsence]);
        handleCloseAbsenceModal();
    };
    
    const handleOpenEditModal = (student: Student) => {
        setSelectedStudentForEdit(student);
        setIsEditModalOpen(true);
    };

    const handleCloseEditModal = () => {
        setIsEditModalOpen(false);
        setSelectedStudentForEdit(null);
    };

    const handleUpdateStudent = (updatedStudent: Student) => {
        setStudents(prevStudents => 
            prevStudents.map(s => s.id === updatedStudent.id ? updatedStudent : s)
        );
        handleCloseEditModal();
    };

    return (
        <main className="container mx-auto px-6 py-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-6">Student Roster</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {students.map(student => (
                    <StudentCard 
                        key={student.id} 
                        student={student}
                        absences={absences.filter(a => a.studentId === student.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())}
                        onRegisterAbsence={handleOpenAbsenceModal}
                        onEditStudent={handleOpenEditModal}
                    />
                ))}
            </div>
            {isAbsenceModalOpen && selectedStudentForAbsence && (
                <AbsenceModal 
                    student={selectedStudentForAbsence}
                    onClose={handleCloseAbsenceModal}
                    onSave={handleSaveAbsence}
                />
            )}
            {isEditModalOpen && selectedStudentForEdit && (
                <EditStudentModal 
                    student={selectedStudentForEdit}
                    onClose={handleCloseEditModal}
                    onSave={handleUpdateStudent}
                />
            )}
        </main>
    );
};


// --- MAIN APP COMPONENT ---
function App() {
  const [view, setView] = useState<AppView>('login');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const loggedInUser = sessionStorage.getItem('currentUser');
    if (loggedInUser) {
      setCurrentUser(JSON.parse(loggedInUser));
      setView('dashboard');
    }
  }, []);

  const handleAuthSuccess = useCallback((user: User) => {
    setCurrentUser(user);
    sessionStorage.setItem('currentUser', JSON.stringify(user));
    setView('dashboard');
  }, []);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    sessionStorage.removeItem('currentUser');
    setView('login');
  }, []);

  if (!currentUser) {
    return <AuthForm view={view as 'login' | 'register'} setView={setView} onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <Header user={currentUser} onLogout={handleLogout} />
      <Dashboard user={currentUser} />
    </div>
  );
}

export default App;