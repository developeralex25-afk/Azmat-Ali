import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { FileText, ClipboardList, Download, Bell, User, ArrowRight, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const StudentDashboard: React.FC = () => {
  const { profile } = useAuth();

  const dashboardCards = [
    {
      title: "Apply Migration Certificate",
      desc: "Request MC for higher studies or transfer.",
      icon: <FileText className="h-8 w-8 text-blue-600" />,
      link: "/apply/MC",
      color: "bg-blue-50"
    },
    {
      title: "Apply Character Certificate",
      desc: "Request CC for job or admission purposes.",
      icon: <GraduationCap className="h-8 w-8 text-emerald-600" />,
      link: "/apply/CC",
      color: "bg-emerald-50"
    },
    {
      title: "Track Application",
      desc: "Check the real-time status of your requests.",
      icon: <ClipboardList className="h-8 w-8 text-amber-600" />,
      link: "/tracking",
      color: "bg-amber-50"
    },
    {
      title: "Download Certificates",
      desc: "Access and download your verified documents.",
      icon: <Download className="h-8 w-8 text-indigo-600" />,
      link: "/tracking",
      color: "bg-indigo-50"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Welcome Header */}
        <div className="bg-indigo-900 rounded-3xl p-8 mb-10 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-3xl font-bold mb-2">Welcome, {profile?.name}!</h1>
            <p className="text-indigo-200">Enrolment No: {profile?.enrolmentNumber} | {profile?.course}</p>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10">
            <GraduationCap className="h-48 w-48 -mr-10 -mb-10" />
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboardCards.map((card, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col h-full"
            >
              <div className={`${card.color} w-14 h-14 rounded-xl flex items-center justify-center mb-6`}>
                {card.icon}
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{card.title}</h3>
              <p className="text-gray-500 text-sm mb-6 flex-grow">{card.desc}</p>
              <Link 
                to={card.link}
                className="inline-flex items-center text-indigo-600 font-bold text-sm hover:text-indigo-800 transition-colors"
              >
                Open Service <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Recent Activity / Quick Info */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Application Overview</h2>
              <Link to="/tracking" className="text-sm text-indigo-600 font-medium">View All</Link>
            </div>
            <div className="space-y-4">
              {/* This would be populated from Firestore */}
              <div className="p-4 bg-gray-50 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-white p-2 rounded-lg shadow-sm">
                    <FileText className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">Migration Certificate</p>
                    <p className="text-xs text-gray-500">Submitted on Oct 24, 2025</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">Under Review</span>
              </div>
              <p className="text-center text-gray-400 text-sm py-4">No other recent applications found.</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Student Profile</h2>
            <div className="space-y-4">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-2xl font-bold">
                  {profile?.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{profile?.name}</p>
                  <p className="text-xs text-gray-500">{profile?.email}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Roll Number</span>
                  <span className="font-medium">{profile?.rollNumber}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Department</span>
                  <span className="font-medium">{profile?.department}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Passing Year</span>
                  <span className="font-medium">{profile?.passingYear}</span>
                </div>
              </div>
              <button className="w-full mt-6 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                Edit Profile
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
