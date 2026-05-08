import { useState, useEffect } from 'react';
import './index.css';
import Header from './components/Header';
import ISSPanel from './components/ISSPanel';
import SpeedChart from './components/SpeedChart';
import NewsPanel from './components/NewsPanel';
import Chatbot from './components/Chatbot';
import { ToastProvider } from './context/ToastContext';
import { useISSTracking } from './hooks/useISS';
import { useNews } from './hooks/useNews';

function DashboardContent() {
  const issData = useISSTracking();
  const { newsByCategory, fetchAllCategories, CATEGORIES } = useNews();

  useEffect(() => {
    fetchAllCategories();
  }, []);

  return (
    <>
      <Header />
      <div className="dashboard">
        <ISSPanel />
        <SpeedChart speeds={issData.speeds} />
        <NewsPanel />
      </div>

      <Chatbot
        issData={{
          position: issData.position,
          people: issData.people,
          positionsCount: issData.positions.length,
        }}
        newsData={newsByCategory}
      />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <DashboardContent />
    </ToastProvider>
  );
}
