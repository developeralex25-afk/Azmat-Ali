import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Users, FileText, Clock, CheckCircle, XCircle, BarChart3, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { db } from '../firebase';
import Navbar from '../components/Navbar';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalApplications: 0,
    pendingApplications: 0,
    approvedCertificates: 0,
    rejectedApplications: 0
  });

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setStats(prev => ({ ...prev, totalStudents: snap.size }));
    });

    const unsubApps = onSnapshot(collection(db, 'applications'), (snap) => {
      const apps = snap.docs.map(doc => doc.data());
      setStats(prev => ({
        ...prev,
        totalApplications: snap.size,
        pendingApplications: apps.filter(a => a.status === 'Submitted' || a.status === 'Under Review').length,
        approvedCertificates: apps.filter(a => a.status === 'Ready for Download' || a.status === 'Approved').length,
        rejectedApplications: apps.filter(a => a.status === 'Rejected').length
      }));
    });

    return () => {
      unsubUsers();
      unsubApps();
    };
  }, []);

  const statCards = [
    { title: "Total Students", value: stats.totalStudents, icon: <Users className="h-6 w-6 text-blue-600" />, color: "bg-blue-50" },
    { title: "Total Applications", value: stats.totalApplications, icon: <FileText className="h-6 w-6 text-indigo-600" />, color: "bg-indigo-50" },
    { title: "Pending Requests", value: stats.pendingApplications, icon: <Clock className="h-6 w-6 text-amber-600" />, color: "bg-amber-50" },
    { title: "Issued Certificates", value: stats.approvedCertificates, icon: <CheckCircle className="h-6 w-6 text-emerald-600" />, color: "bg-emerald-50" },
    { title: "Rejected Apps", value: stats.rejectedApplications, icon: <XCircle className="h-6 w-6 text-red-600" />, color: "bg-red-50" }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of university certificate management system.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          {statCards.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
            >
              <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                {stat.icon}
              </div>
              <p className="text-sm font-medium text-gray-500">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <BarChart3 className="h-6 w-6 mr-2 text-indigo-600" /> Quick Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link to="/admin/applications" className="p-4 bg-indigo-600 text-white rounded-xl font-bold text-center hover:bg-indigo-700 transition-all shadow-md">
                Manage Applications
              </Link>
              <button className="p-4 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold text-center hover:bg-gray-50 transition-all">
                Student Management
              </button>
              <button className="p-4 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold text-center hover:bg-gray-50 transition-all">
                System Settings
              </button>
              <button className="p-4 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold text-center hover:bg-gray-50 transition-all">
                Generate Reports
              </button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent Applications</h2>
              <Link to="/admin/applications" className="text-sm text-indigo-600 font-medium">View All</Link>
            </div>
            <div className="space-y-4">
              {/* This would be a real list from Firestore */}
              <p className="text-center text-gray-400 py-10">Real-time activity feed will appear here.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
