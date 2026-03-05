import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { FileText, Upload, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const ApplyCertificate: React.FC = () => {
  const { type } = useParams<{ type: 'MC' | 'CC' }>();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !profile) return;

    setLoading(true);
    try {
      const applicationData = {
        studentId: auth.currentUser.uid,
        studentName: profile.name,
        certificateType: type,
        submissionDate: new Date().toISOString(),
        status: 'Submitted',
        reasonForMigration: type === 'MC' ? reason : null,
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'applications'), applicationData);
      setSuccess(true);
      setTimeout(() => navigate('/tracking'), 2000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'applications');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-10 text-center">
          <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
          <p className="text-gray-600 mb-8">Your request for {type === 'MC' ? 'Migration' : 'Character'} Certificate has been received. Redirecting to tracking...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-500 hover:text-indigo-600 mb-8 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" /> Back to Dashboard
        </button>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="bg-indigo-900 p-8 text-white">
            <h1 className="text-2xl font-bold">Apply for {type === 'MC' ? 'Migration' : 'Character'} Certificate</h1>
            <p className="text-indigo-200 text-sm mt-1">Please fill in the details below to submit your application.</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* Read-only Student Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-2xl border border-gray-100">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Student Name</label>
                <p className="font-medium text-gray-900">{profile?.name}</p>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Father's Name</label>
                <p className="font-medium text-gray-900">{profile?.fatherName}</p>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Enrolment Number</label>
                <p className="font-medium text-gray-900">{profile?.enrolmentNumber}</p>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Roll Number</label>
                <p className="font-medium text-gray-900">{profile?.rollNumber}</p>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Course</label>
                <p className="font-medium text-gray-900">{profile?.course}</p>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Passing Year</label>
                <p className="font-medium text-gray-900">{profile?.passingYear}</p>
              </div>
            </div>

            {/* Application Specific Fields */}
            {type === 'MC' && (
              <div className="space-y-4">
                <h3 className="font-bold text-gray-900">Migration Details</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Migration</label>
                  <textarea 
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                    rows={4}
                    placeholder="e.g., Applying for higher studies at XYZ University"
                  ></textarea>
                </div>
              </div>
            )}

            {/* Document Upload Simulation */}
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900">Required Documents</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center hover:border-indigo-300 transition-colors cursor-pointer">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">Upload Marksheet</p>
                  <p className="text-xs text-gray-500 mt-1">PDF or Image (Max 2MB)</p>
                </div>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center hover:border-indigo-300 transition-colors cursor-pointer">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">Upload ID Proof</p>
                  <p className="text-xs text-gray-500 mt-1">Aadhaar or Student ID</p>
                </div>
              </div>
              <p className="text-xs text-amber-600 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" /> Note: Ensure all documents are clear and legible.
              </p>
            </div>

            <div className="pt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg disabled:opacity-50"
              >
                {loading ? 'Submitting Application...' : 'Submit Application'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default ApplyCertificate;
