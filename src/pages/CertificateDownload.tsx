import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Download, Share2, ArrowLeft, CheckCircle, ShieldCheck, GraduationCap } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { db } from '../firebase';
import { Certificate, StudentProfile } from '../types';
import Navbar from '../components/Navbar';

const CertificateDownload: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const certRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        const certSnap = await getDoc(doc(db, 'certificates', id));
        if (certSnap.exists()) {
          const certData = certSnap.data() as Certificate;
          setCertificate(certData);
          
          const studentSnap = await getDoc(doc(db, 'users', certData.studentId));
          if (studentSnap.exists()) {
            setStudent(studentSnap.data() as StudentProfile);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleDownloadPDF = async () => {
    if (!certRef.current) return;
    const canvas = await html2canvas(certRef.current, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${certificate?.certificateType}_${certificate?.certificateId}.pdf`);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!certificate || !student) return <div className="min-h-screen flex items-center justify-center">Certificate not found.</div>;

  const verificationUrl = `${window.location.origin}/verify/${certificate.certificateId}`;

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-indigo-600 mb-2 transition-colors">
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Your Digital Certificate</h1>
            <p className="text-gray-500">Verified and issued by University Administration.</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={handleDownloadPDF}
              className="flex items-center bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg"
            >
              <Download className="h-5 w-5 mr-2" /> Download PDF
            </button>
            <button className="flex items-center bg-white text-gray-700 border border-gray-200 px-6 py-3 rounded-xl font-bold hover:bg-gray-50 transition-all">
              <Share2 className="h-5 w-5 mr-2" /> Share
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Certificate Preview */}
          <div className="lg:col-span-2">
            <div 
              ref={certRef}
              className="bg-white p-12 shadow-2xl rounded-sm border-[12px] border-indigo-900 relative overflow-hidden aspect-[1/1.414]"
              style={{ fontFamily: "'Times New Roman', serif" }}
            >
              {/* Watermark */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                <GraduationCap className="w-96 h-96" />
              </div>

              {/* Header */}
              <div className="text-center mb-12 relative z-10">
                <div className="flex justify-center mb-4">
                  <GraduationCap className="h-16 w-16 text-indigo-900" />
                </div>
                <h2 className="text-3xl font-bold text-indigo-900 uppercase tracking-widest mb-1">National Digital University</h2>
                <p className="text-sm text-gray-600 italic">Established under the University Act, 2026</p>
                <div className="w-full h-1 bg-indigo-900 mt-6 mb-2"></div>
                <div className="w-full h-[1px] bg-indigo-900"></div>
              </div>

              {/* Body */}
              <div className="text-center space-y-8 relative z-10">
                <h3 className="text-2xl font-bold underline underline-offset-8 decoration-indigo-900">
                  {certificate.certificateType === 'MC' ? 'MIGRATION CERTIFICATE' : 'CHARACTER CERTIFICATE'}
                </h3>
                
                <div className="text-lg leading-relaxed text-gray-800 text-justify">
                  <p className="mb-6">
                    This is to certify that <span className="font-bold border-b border-gray-400 px-2">{student.name}</span>, 
                    son/daughter of <span className="font-bold border-b border-gray-400 px-2">{student.fatherName}</span>, 
                    bearing Enrolment Number <span className="font-bold">{student.enrolmentNumber}</span> and 
                    Roll Number <span className="font-bold">{student.rollNumber}</span>, was a student of 
                    <span className="font-bold"> {student.course}</span> in the Department of <span className="font-bold">{student.department}</span>.
                  </p>
                  
                  {certificate.certificateType === 'MC' ? (
                    <p>
                      He/She has passed the qualifying examination in the year <span className="font-bold">{student.passingYear}</span>. 
                      The University has no objection to his/her continuing studies in any other University/Institution.
                    </p>
                  ) : (
                    <p>
                      He/She has been a student of this University during the academic session. To the best of our knowledge, 
                      he/she bears a good moral character and has not been involved in any activities detrimental to the University.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-12 pt-16">
                  <div className="text-left">
                    <p className="text-sm text-gray-500">Certificate ID: <span className="text-gray-900 font-bold">{certificate.certificateId}</span></p>
                    <p className="text-sm text-gray-500">Date of Issue: <span className="text-gray-900 font-bold">{new Date(certificate.issueDate).toLocaleDateString()}</span></p>
                  </div>
                  <div className="text-right">
                    <div className="h-16 flex items-end justify-end mb-2">
                      <span className="font-serif italic text-xl text-indigo-900">Digital Registrar</span>
                    </div>
                    <p className="text-sm font-bold text-indigo-900 uppercase">Registrar of University</p>
                  </div>
                </div>
              </div>

              {/* QR Code Footer */}
              <div className="absolute bottom-12 left-12 flex items-center space-x-4">
                <QRCodeSVG value={verificationUrl} size={80} />
                <div className="text-[10px] text-gray-400 max-w-[150px]">
                  Scan to verify the authenticity of this digital certificate on the official University Portal.
                </div>
              </div>
            </div>
          </div>

          {/* Verification Info */}
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <ShieldCheck className="h-5 w-5 mr-2 text-green-600" /> Security Info
              </h3>
              <div className="space-y-4 text-sm">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <p className="text-gray-600">Digitally signed by the University Registrar.</p>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <p className="text-gray-600">Unique Certificate ID for global verification.</p>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <p className="text-gray-600">QR Code linked to real-time database record.</p>
                </div>
              </div>
            </div>

            <div className="bg-indigo-900 p-8 rounded-3xl text-white shadow-lg">
              <h3 className="text-lg font-bold mb-4">Verification URL</h3>
              <p className="text-xs text-indigo-200 mb-4 break-all">{verificationUrl}</p>
              <button 
                onClick={() => navigator.clipboard.writeText(verificationUrl)}
                className="w-full py-2 bg-indigo-800 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                Copy Link
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CertificateDownload;
