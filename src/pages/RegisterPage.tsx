import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { GraduationCap, User, Mail, Lock, Phone, BookOpen, Hash, Calendar, AlertCircle } from 'lucide-react';
import { auth, db } from '../firebase';
import Navbar from '../components/Navbar';

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    fatherName: '',
    enrolmentNumber: '',
    rollNumber: '',
    course: '',
    department: '',
    passingYear: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      
      // Create user profile in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: formData.name,
        fatherName: formData.fatherName,
        enrolmentNumber: formData.enrolmentNumber,
        rollNumber: formData.rollNumber,
        course: formData.course,
        department: formData.department,
        passingYear: formData.passingYear,
        phone: formData.phone,
        email: formData.email,
        role: 'student'
      });

      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900">Student Registration</h2>
            <p className="mt-2 text-sm text-gray-600">Create your account to apply for certificates</p>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 flex items-center space-x-3">
              <AlertCircle className="h-5 w-5 text-red-400" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={handleRegister}>
            {/* Personal Info */}
            <div className="space-y-4">
              <h3 className="font-bold text-indigo-900 border-b pb-2">Personal Information</h3>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label>
                <input name="name" required onChange={handleChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Father's Name</label>
                <input name="fatherName" required onChange={handleChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm" placeholder="Robert Doe" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone Number</label>
                <input name="phone" required onChange={handleChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm" placeholder="+91 9876543210" />
              </div>
            </div>

            {/* Academic Info */}
            <div className="space-y-4">
              <h3 className="font-bold text-indigo-900 border-b pb-2">Academic Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Enrolment No.</label>
                  <input name="enrolmentNumber" required onChange={handleChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm" placeholder="ENR123" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Roll No.</label>
                  <input name="rollNumber" required onChange={handleChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm" placeholder="ROLL456" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Course</label>
                <input name="course" required onChange={handleChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm" placeholder="B.Tech Computer Science" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Dept.</label>
                  <input name="department" required onChange={handleChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm" placeholder="Engineering" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Passing Year</label>
                  <input name="passingYear" required onChange={handleChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm" placeholder="2025" />
                </div>
              </div>
            </div>

            {/* Account Info */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="font-bold text-indigo-900 border-b pb-2">Account Credentials</h3>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email Address</label>
                <input name="email" type="email" required onChange={handleChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm" placeholder="student@university.edu" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Password</label>
                  <input name="password" type="password" required onChange={handleChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm" placeholder="••••••••" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Confirm Password</label>
                  <input name="confirmPassword" type="password" required onChange={handleChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm" placeholder="••••••••" />
                </div>
              </div>
            </div>

            <div className="md:col-span-2 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-4 px-4 border border-transparent text-lg font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all disabled:opacity-50 shadow-lg"
              >
                {loading ? 'Creating Account...' : 'Register as Student'}
              </button>
              <p className="mt-4 text-center text-sm text-gray-600">
                Already have an account?{' '}
                <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-500">
                  Login here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
