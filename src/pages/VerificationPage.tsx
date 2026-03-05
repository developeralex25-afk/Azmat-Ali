import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { ShieldCheck, XCircle, GraduationCap, CheckCircle, FileText, Calendar, User, Hash } from 'lucide-react';
import { motion } from 'motion/react';
import { db } from '../firebase';
import { Certificate } from '../types';
import Navbar from '../components/Navbar';

const VerificationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const verify = async () => {
      if (!id) return;
      try {
        const q = query(collection(db, 'certificates'), where('certificateId', '==', id));
        const snap = await getDocs(q);
        if (!snap.empty) {
          setCertificate(snap.docs[0].data() as Certificate);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [id]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : error ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-12 shadow-xl text-center border-t-8 border-red-500"
          >
            <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="h-12 w-12 text-red-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Verification Failed</h1>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              The certificate ID <span className="font-bold text-red-600">{id}</span> was not found in our database. This document may be invalid or forged.
            </p>
            <Link to="/" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all">
              Return to Home
            </Link>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-xl overflow-hidden border-t-8 border-green-500"
          >
            <div className="p-10 text-center border-b border-gray-100">
              <div className="bg-green-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheck className="h-12 w-12 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Certificate Verified</h1>
              <p className="text-green-600 font-bold uppercase tracking-widest text-sm">Authentic Document</p>
            </div>

            <div className="p-10 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="flex items-start space-x-4">
                  <div className="bg-indigo-50 p-3 rounded-xl">
                    <User className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Student Name</p>
                    <p className="text-lg font-bold text-gray-900">{certificate?.studentName}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-indigo-50 p-3 rounded-xl">
                    <FileText className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Certificate Type</p>
                    <p className="text-lg font-bold text-gray-900">
                      {certificate?.certificateType === 'MC' ? 'Migration Certificate' : 'Character Certificate'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-indigo-50 p-3 rounded-xl">
                    <Hash className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Certificate ID</p>
                    <p className="text-lg font-bold text-gray-900 font-mono">{certificate?.certificateId}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-indigo-50 p-3 rounded-xl">
                    <Calendar className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Issue Date</p>
                    <p className="text-lg font-bold text-gray-900">
                      {new Date(certificate?.issueDate || "").toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex items-center space-x-4">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <p className="text-sm text-gray-600">
                  This document is officially issued by <span className="font-bold text-gray-900">National Digital University</span> and is valid for all legal and professional purposes.
                </p>
              </div>
            </div>

            <div className="bg-indigo-900 p-6 text-center">
              <div className="flex justify-center items-center space-x-2 text-white">
                <GraduationCap className="h-5 w-5 text-indigo-300" />
                <span className="font-bold">UniCert Verification System</span>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default VerificationPage;
