import { AnimatePresence, motion } from 'framer-motion';
import { SideQuestProvider, useSideQuest } from './context/SideQuestContext';
import { Navbar } from './components/layout/Navbar';
import { SpinPage } from './pages/SpinPage';
import { HobbiesPage } from './pages/HobbiesPage';
import { SettingsPage } from './pages/SettingsPage';

function MainContent() {
  const { activeTab, state } = useSideQuest();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={state.settings.reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={state.settings.reducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: state.settings.reducedMotion ? 0 : 0.18 }}
          >
            {activeTab === 'spin' && <SpinPage />}
            {activeTab === 'hobbies' && <HobbiesPage />}
            {activeTab === 'settings' && <SettingsPage />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export function App() {
  return (
    <SideQuestProvider>
      <MainContent />
    </SideQuestProvider>
  );
}

export default App;
