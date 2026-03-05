import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, setDoc } from 'firebase/firestore';
import { FileText, CheckCircle, XCircle, Eye, Search, Filter, AlertCircle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Application } from '../types';
import Navbar from '../components/Navbar';

const AdminApplications: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'applications'), orderBy('submissionDate', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const apps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
      setApplications(apps);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleUpdateStatus = async (appId: string, newStatus: string) => {
    try {
      const appRef = doc(db, 'applications', appId);
      await updateDoc(appRef, { 
        status: newStatus,
        remarks: remarks
      });

      // If approved, create a certificate record
      if (newStatus === 'Ready for Download') {
        const app = applications.find(a => a.id === appId);
        if (app) {
          const certId = `CERT-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
          await setDoc(doc(db, 'certificates', appId), {
            applicationId: appId,
            studentId: app.studentId,
            certificateType: app.certificateType,
            issueDate: new Date().toISOString(),
            certificateId: certId,
            studentName: app.studentName
          });
        }
      }
      
      setSelectedApp(null);
      setRemarks('');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'applications');
    }
  };

  const filteredApps = applications.filter(app => 
    app.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.id.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Applications</h1>
            <p className="text-gray-500 mt-1">Review and process certificate requests.</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input 
                type="text"
                placeholder="Search by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 text-sm w-64"
              />
            </div>
            <button className="p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">
              <Filter className="h-5 w-5 text-gray-500" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Student</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                          {app.studentName.charAt(0)}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-bold text-gray-900">{app.studentName}</div>
                          <div className="text-xs text-gray-500">ID: {app.id.substring(0, 8)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${app.certificateType === 'MC' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {app.certificateType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(app.submissionDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        app.status === 'Submitted' ? 'bg-blue-100 text-blue-700' :
                        app.status === 'Under Review' ? 'bg-amber-100 text-amber-700' :
                        app.status === 'Ready for Download' ? 'bg-indigo-100 text-indigo-700' :
                        app.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        onClick={() => setSelectedApp(app)}
                        className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 p-2 rounded-lg"
                      >
                        <Eye className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal for Review */}
        {selectedApp && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Review Application</h2>
                  <button onClick={() => setSelectedApp(null)} className="text-gray-400 hover:text-gray-600">
                    <XCircle className="h-6 w-6" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-8 bg-gray-50 p-6 rounded-2xl">
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Student Name</p>
                    <p className="font-bold text-gray-900">{selectedApp.studentName}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Certificate Type</p>
                    <p className="font-bold text-gray-900">{selectedApp.certificateType === 'MC' ? 'Migration' : 'Character'}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs font-bold text-gray-400 uppercase">Reason / Details</p>
                    <p className="text-sm text-gray-700 mt-1">{selectedApp.reasonForMigration || 'N/A'}</p>
                  </div>
                </div>

                <div className="mb-8">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Admin Remarks</label>
                  <textarea 
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                    rows={3}
                    placeholder="Add any internal notes or reasons for rejection..."
                  ></textarea>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button 
                    onClick={() => handleUpdateStatus(selectedApp.id, 'Under Review')}
                    className="flex-1 py-3 px-4 bg-amber-100 text-amber-700 font-bold rounded-xl hover:bg-amber-200 transition-colors"
                  >
                    Mark Under Review
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(selectedApp.id, 'Ready for Download')}
                    className="flex-1 py-3 px-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-md"
                  >
                    Approve & Issue
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(selectedApp.id, 'Rejected')}
                    className="flex-1 py-3 px-4 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminApplications;
