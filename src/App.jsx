import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import Toast from './components/common/Toast';
import AppLayout from './components/layout/AppLayout';
import AboutPage from './pages/AboutPage';
import AchievementsPage from './pages/AchievementsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AssistantPage from './pages/AssistantPage';
import BookDetailPage from './pages/BookDetailPage';
import ChallengesPage from './pages/ChallengesPage';
import CommunityPage from './pages/CommunityPage';
import DashboardPage from './pages/DashboardPage';
import ExplorePage from './pages/ExplorePage';
import GoalsPage from './pages/GoalsPage';
import JournalPage from './pages/JournalPage';
import KnowledgePage from './pages/KnowledgePage';
import LandingPage from './pages/LandingPage';
import LibraryPage from './pages/LibraryPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import OnboardingPage from './pages/OnboardingPage';
import ProfilePage from './pages/ProfilePage';
import ReviewsPage from './pages/ReviewsPage';
import SettingsPage from './pages/SettingsPage';
import SignupPage from './pages/SignupPage';
import TrackerPage from './pages/TrackerPage';

export default function App() {
  return (
    <AppProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Website Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/features" element={<AboutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />

            {/* Reader Application Shell Routes */}
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/book/:bookId" element={<BookDetailPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/reading-tracker" element={<TrackerPage />} />
              <Route path="/goals" element={<GoalsPage />} />
              <Route path="/challenges" element={<ChallengesPage />} />
              <Route path="/journal" element={<JournalPage />} />
              <Route path="/knowledge" element={<KnowledgePage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <Toast />
        </BrowserRouter>
      </ThemeProvider>
    </AppProvider>
  );
}
