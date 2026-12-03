import "./App.css";
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import { UserProvider } from "./context/AuthContext";
import { CourseProvider } from "./context/CourseContext";
import { SubjectProvider } from "./context/SubjectContext";

import Login from "./pages/Login";
import Account from "./pages/Account";
import Home from "./pages/Home";
import Features from "./pages/Features";

import MyAIRecommendedCourses from "./components/data-display/MyAIRecommendedCourses";
//subjects
import ViewSubjectsPage from "./components/data-display/ViewSubjectsPage";
import StudentDashboard from "./components/data-display/StudentDashboard";
import TutorDashboard from "./components/data-display/TutorDashboard";
import ParentDashboard from "./components/data-display/ParentDashboard";
import StudentViewUniversities from "./components/data-display/StudentViewUniversities";
import UniversityCourses from "./components/data-display/UnivesityCourses";

//auth
import RequestReset from "./pages/RequestReset";
import ResetPassword from "./pages/ResetPassword";
import VerifyAccount from "./pages/VerifyAccount";

import MainLayout from "./components/layout/MainLayout";
import AuthLayout from "./components/layout/AuthLayout";
import NotFound from "./pages/NotFound";
import Contact from "./pages/Contact";
import AdminAddQualification from "./components/forms/AdminAddCourse";
import AdminDashboard from "./components/data-display/AdminDashboard";
import NotAuthorized from "./pages/NotAuthorized";
import RoleRoute from "./routes/RoleRoute";
import StudentMatchedCourses from "./components/data-display/StudentMatchedCourses";
//cookies
import CookieModal from "./components/data-display/CookieModal";
import RouteTracking from "./routes/RouteTracking";

import ScrollToTop from "./components/ScrollToTop";
import WelcomeOnboarding from "./components/data-display/WelcomeOnboarding";
import BlogList from "./pages/BlogList";
import BlogPost from "./pages/BlogPost";
import DeepDive from "./components/data-display/DeepDive";
import SendEmailPage from "./components/forms/SendEmailPage";
import NsfasEligibilityChecker from "./components/forms/NsfasEligibilityChecker";
import CourseComparisons from "./components/data-display/CourseComparisons";
import DiplomaCourses from "./pages/DiplomaCourses";
import NoMathsCourses from "./pages/NoMathsCourses";
import HigherCertificateCourses from "./pages/HighCertificateCourses";
import ExtendedProgrammes from "./pages/ExtendedCourses";
import BachelorCourses from "./pages/BachelorCourses";
import Prospectus from "./components/data-display/Prospectus";
import AddProspectus from "./components/forms/AddProspectus";
import TermsOfService from "./components/data-display/legal/TermsOfService";
import CookiePolicy from "./components/data-display/legal/CookiePolicy";
import PrivacyPolicy from "./components/data-display/legal/PrivacyPolicy";
import Popia from "./components/data-display/legal/POPIA";
import AppNavigationLayout from "./components/layout/AppNavigationLayout";
import AdminViewQualifications from "./components/data-display/AdminViewQualification";
import AdminAddUniversity from "./components/forms/AdminAddUniversity";
import AdminViewUniversities from "./components/data-display/AdminViewUniversities";
import AdminViewBlogs from "./components/data-display/AdminViewBlog";
import AddBlogPost from "./components/forms/AddBlogPost";
import AdminUserList from "./components/data-display/AdminViewUsers";
import AddUser from "./components/forms/AdminAddUser";
import { CareerGoals } from "./components/forms/PersonalityFiles/CareerGoals";
import { PersonalityProfile } from "./components/forms/PersonalityFiles/PersonalityProfile";
import MyCareerGoals from "./components/data-display/CareerGoals";
import MyPersonalityProfile from "./components/data-display/PersonalityProfile";
import StudentAddSubjects from "./components/forms/StudentAddSubjects";
import GuestCalculateAPS from "./components/forms/GuestCalculateAPS";
import GuestResultsSummary from "./components/data-display/GuestResultsSummary";
import SubjectsSettings from "./components/data-display/SubjectsSettings";
function App() {
  return (
    <UserProvider>
      <CourseProvider>
        <SubjectProvider>
          <Router>
            <ScrollToTop />
            <CookieModal />
            <RouteTracking />

            <Routes>
              {/* ================================== */}
              {/* PUBLIC WEBSITE - NAVBAR + FOOTER   */}
              {/* ================================== */}

              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/features" element={<Features />} />
                <Route path="/contact-us" element={<Contact />} />

                {/* LEGAL */}
                <Route
                  path="/terms-and-conditions"
                  element={<TermsOfService />}
                />

                <Route path="/privacy-policy" element={<PrivacyPolicy />} />

                <Route path="/cookie-policy" element={<CookiePolicy />} />

                <Route path="/popia" element={<Popia />} />

                {/* BLOGS */}
                <Route path="/blogs" element={<BlogList />} />

                <Route path="/blog/:slug" element={<BlogPost />} />
              </Route>

              {/* ================================== */}
              {/* APPLICATION PAGES                 */}
              {/* ================================== */}

              <Route element={<AppNavigationLayout />}>
                {/* -------------------------------- */}
                {/* PUBLIC TOOLS AND COURSE PAGES    */}
                {/* -------------------------------- */}

                <Route path="/aps-calculator" element={<GuestCalculateAPS />} />
                <Route
                  path="/aps-calculator/results"
                  element={<GuestResultsSummary />}
                />

                <Route
                  path="/nsfas-eligibility-checker"
                  element={<NsfasEligibilityChecker />}
                />

                <Route
                  path="/university-prospectuses"
                  element={<Prospectus />}
                />

                {/* COURSE CATEGORIES */}

                <Route path="/diploma-courses" element={<DiplomaCourses />} />

                <Route
                  path="/bachelor-degree-courses"
                  element={<BachelorCourses />}
                />

                <Route
                  path="/extended-programmes"
                  element={<ExtendedProgrammes />}
                />

                <Route
                  path="/higher-certificate-courses"
                  element={<HigherCertificateCourses />}
                />

                <Route
                  path="/courses-without-maths"
                  element={<NoMathsCourses />}
                />

                {/* ================================= */}
                {/* STUDENT ROUTES                   */}
                {/* ================================= */}

                <Route element={<RoleRoute allowedRoles={["STUDENT"]} />}>
                  <Route
                    path="/student/dashboard"
                    element={<StudentDashboard />}
                  />

                  {/* SUBJECTS */}

                  <Route
                    path="/student/add/subjects"
                    element={<StudentAddSubjects />}
                  />

                  <Route
                    path="/student/view/subjects"
                    element={<ViewSubjectsPage />}
                  />

                  {/* COURSES */}

                  <Route
                    path="/view-courses"
                    element={<StudentViewUniversities />}
                  />

                  <Route
                    path="/view-courses/:courseSlug"
                    element={<UniversityCourses />}
                  />

                  <Route
                    path="/student/view/my-recommeded-courses"
                    element={<MyAIRecommendedCourses />}
                  />

                  <Route
                    path="/student/ai-recommended-courses"
                    element={<StudentMatchedCourses />}
                  />

                  <Route
                    path="/student/course-comparisons"
                    element={<CourseComparisons />}
                  />

                  <Route
                    path="/student/course-deep-dive"
                    element={<DeepDive />}
                  />

                  {/* PERSONALITY  and CAREER GOALS*/}

                  <Route
                    path="/student/add/career-goals"
                    element={<CareerGoals />}
                  />

                  <Route
                    path="/student/add/personality"
                    element={<PersonalityProfile />}
                  />

                  <Route
                    path="/student/view/personality"
                    element={<MyPersonalityProfile />}
                  />
                  <Route
                    path="/student/view/career-goals"
                    element={<MyCareerGoals />}
                  />

                  {/*Settingd */}
                  <Route
                    path="/student/settings/subjects"
                    element={<SubjectsSettings />}
                  />
                </Route>

                {/* ================================= */}
                {/* PARENT ROUTES                    */}
                {/* ================================= */}

                <Route element={<RoleRoute allowedRoles={["PARENT"]} />}>
                  <Route
                    path="/parent/dashboard"
                    element={<ParentDashboard />}
                  />
                </Route>

                {/* ================================= */}
                {/* TUTOR ROUTES                     */}
                {/* ================================= */}

                <Route element={<RoleRoute allowedRoles={["TUTOR"]} />}>
                  <Route path="/tutor/dashboard" element={<TutorDashboard />} />
                </Route>

                {/* ================================= */}
                {/* ADMIN ROUTES                     */}
                {/* ================================= */}

                <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />

                  <Route
                    path="/admin/add/qualification"
                    element={<AdminAddQualification />}
                  />
                  <Route
                    path="/admin/manage/qualifications"
                    element={<AdminViewQualifications />}
                  />

                  <Route
                    path="/admin/manage/university-prospectuses"
                    element={<Prospectus />}
                  />

                  <Route
                    path="/admin/add/university-prospectus"
                    element={<AddProspectus />}
                  />

                  <Route
                    path="/admin/manage/accounts"
                    element={<AdminUserList />}
                  />

                  <Route path="/admin/add/account" element={<AddUser />} />

                  <Route
                    path="/admin/add/university"
                    element={<AdminAddUniversity />}
                  />

                  <Route
                    path="/admin/manage/universities"
                    element={<AdminViewUniversities />}
                  />

                  <Route
                    path="/admin/manage/blog-posts"
                    element={<AdminViewBlogs />}
                  />
                  <Route
                    path="/admin/add/blog-post"
                    element={<AddBlogPost />}
                  />

                  <Route path="/admin/send-email" element={<SendEmailPage />} />
                </Route>
              </Route>

              {/* ================================== */}
              {/* GUEST ONBOARDING                  */}
              {/* ================================== */}

              <Route element={<RoleRoute allowedRoles={["GUEST"]} />}>
                <Route path="/welcome" element={<WelcomeOnboarding />} />
              </Route>

              {/* ================================== */}
              {/* AUTHENTICATION PAGES              */}
              {/* ================================== */}

              <Route element={<AuthLayout />}>
                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Account />} />

                <Route path="/request-reset" element={<RequestReset />} />

                <Route path="/reset-password" element={<ResetPassword />} />

                <Route path="/verify-account" element={<VerifyAccount />} />
              </Route>

              {/* ================================== */}
              {/* FALLBACK ROUTES                   */}
              {/* ================================== */}

              <Route path="/not-authorized" element={<NotAuthorized />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Router>
        </SubjectProvider>
      </CourseProvider>
    </UserProvider>
  );
}

export default App;
