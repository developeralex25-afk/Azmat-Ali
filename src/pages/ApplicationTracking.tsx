import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { ClipboardList, Clock, CheckCircle, XCircle, Search, Download, ArrowRight, FileText } from 'lucide-react';
import { db, auth } from '../firebase';
import { Application } from '../types';
import Navbar from '../components/Navbar';

const ApplicationTracking: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'applications'),
      where('studentId', '==', auth.currentUser.uid),
      orderBy('submissionDate', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const apps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
      setApplications(apps);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Submitted': return 'bg-blue-100 text-blue-700';
      case 'Under Review': return 'bg-amber-100 text-amber-700';
      case 'Approved': return 'bg-green-100 text-green-700';
      case 'Rejected': return 'bg-red-100 text-red-700';
      case 'Ready for Download': return 'bg-indigo-100 text-indigo-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Submitted': return <Clock className="h-5 w-5" />;
      case 'Under Review': return <Search className="h-5 w-5" />;
      case 'Approved': return <CheckCircle className="h-5 w-5" />;
      case 'Rejected': return <XCircle className="h-5 w-5" />;
      case 'Ready for Download': return <Download className="h-5 w-5" />;
      default: return <Clock className="h-5 w-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Track Applications</h1>
            <p className="text-gray-500 mt-1">View the status of your certificate requests.</p>
          </div>
          <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-2">
            <ClipboardList className="h-6 w-6 text-indigo-600" />
            <span className="font-bold text-gray-900">{applications.length} Applications</span>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-3xl p-20 text-center shadow-sm border border-gray-100">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <ClipboardList className="h-10 w-10 text-gray-300" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Applications Found</h2>
            <p className="text-gray-500 mb-8">You haven't applied for any certificates yet.</p>
            <Link to="/dashboard" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all">
              Apply Now
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {applications.map((app) => (
              <div key={app.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex items-start space-x-4">
                    <div className="bg-indigo-50 p-3 rounded-xl">
                      <FileText className="h-8 w-8 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {app.certificateType === 'MC' ? 'Migration Certificate' : 'Character Certificate'}
                      </h3>
                      <p className="text-sm text-gray-500">Application ID: {app.id.substring(0, 8).toUpperCase()}</p>
                      <p className="text-xs text-gray-400 mt-1">Submitted on {new Date(app.submissionDate).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-4">
                    <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold ${getStatusColor(app.status)}`}>
                      <span className="mr-2">{getStatusIcon(app.status)}</span>
                      {app.status}
                    </div>
                    
                    {app.status === 'Ready for Download' && (
                      <Link 
                        to={`/download/${app.id}`}
                        className="flex items-center text-indigo-600 font-bold text-sm hover:text-indigo-800"
                      >
                        Download Certificate <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    )}
                    
                    {app.remarks && (
                      <p className="text-xs text-gray-500 italic max-w-xs sm:text-right">
                        Remark: {app.remarks}
                      </p>
                    )}
                  </div>
                </div>
                
                {/* Progress Bar */}
                <div className="bg-gray-50 px-8 py-4 border-t border-gray-100">
                  <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-indigo-600 bg-indigo-200">
                          Progress
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-semibold inline-block text-indigo-600">
                          {app.status === 'Submitted' ? '25%' : 
                           app.status === 'Under Review' ? '50%' : 
                           app.status === 'Approved' ? '75%' : 
                           app.status === 'Ready for Download' ? '100%' : '0%'}
                        </span>
                      </div>
                    </div>
                    <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-indigo-100">
                      <div 
                        style={{ width: app.status === 'Submitted' ? '25%' : 
                                       app.status === 'Under Review' ? '50%' : 
                                       app.status === 'Approved' ? '75%' : 
                                       app.status === 'Ready for Download' ? '100%' : '0%' }}
                        className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-600 transition-all duration-500"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ApplicationTracking;
