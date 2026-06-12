import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Award, ShieldCheck, Printer, Calendar, ShieldAlert, X, FileText } from 'lucide-react';

const Certificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Selected certificate for detail modal
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const res = await api.get('/api/certificates');
        if (res.data.success) {
          setCertificates(res.data.data);
        }
      } catch (err) {
        setError('Failed to fetch certificates ledger.');
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-cyber-blue border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in print:hidden">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Certificates Vault</h1>
        <p className="text-sm text-slate-400">Review and print your earned cybersecurity credentials.</p>
      </div>

      {error && (
        <div className="glass-card rounded-xl p-4 border-red-500/20 bg-red-500/5 text-red-400 text-xs flex items-center space-x-2">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Certificates grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {certificates.length > 0 ? (
          certificates.map((cert) => (
            <div
              key={cert._id}
              onClick={() => setSelectedCert(cert)}
              className="glass-card rounded-2xl p-6 border-cyber-blue/20 bg-cyber-navy/40 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:border-cyber-blue/40 hover:shadow-neon-blue group relative overflow-hidden"
            >
              <div className="absolute -right-6 -bottom-6 h-20 w-20 bg-cyber-blue/5 rounded-full blur-md group-hover:bg-cyber-blue/10 transition-colors" />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-lg bg-cyber-blue/10 text-cyber-blue">
                    <Award className="h-5 w-5" />
                  </div>
                  <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">OFFICIAL SEAL</span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white leading-tight group-hover:text-cyber-blue transition-colors">
                    {cert.courseName}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">
                    Serial: {cert.certificateId}
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-cyber-border/40 flex justify-between items-center text-[10px] text-slate-400">
                <span className="flex items-center space-x-1">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{new Date(cert.completionDate).toLocaleDateString()}</span>
                </span>
                <span className="text-cyber-blue font-bold font-mono group-hover:underline flex items-center space-x-0.5">
                  <span>View Details</span>
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-3 text-center py-16 glass-card rounded-xl text-slate-500 space-y-4">
            <Award className="h-10 w-10 text-slate-600 mx-auto" />
            <div>
              <p className="text-sm font-semibold">No credentials issued yet.</p>
              <p className="text-xs text-slate-400 mt-1">Complete courses with 100% progress to generate certificates.</p>
            </div>
          </div>
        )}
      </div>

      {/* Digital Certificate Viewer Modal */}
      {selectedCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712]/90 p-4 backdrop-blur-sm animate-fade-in">
          <div className="relative max-w-4xl w-full bg-[#0b1329] border border-cyber-blue/30 rounded-2xl p-6 sm:p-10 shadow-neon-blue space-y-8 select-none print:p-0 print:border-none print:shadow-none print:bg-white print:text-black">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedCert(null)}
              className="absolute top-4 right-4 p-1 rounded-full border border-cyber-border hover:bg-slate-900 text-slate-400 hover:text-white transition-all print:hidden"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Certificate frame layout */}
            <div className="border-4 border-double border-cyber-blue/30 p-6 sm:p-8 rounded-xl space-y-6 text-center relative print:border-black print:text-black">
              {/* Background badge icon */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 opacity-5 pointer-events-none print:hidden">
                <ShieldCheck className="h-96 w-96 text-cyber-blue" />
              </div>

              <div className="space-y-2">
                <h2 className="text-xs font-bold tracking-widest text-cyber-blue font-mono uppercase print:text-black">
                  CYBERSHIELD AI SECURITY CLEARANCE CERTIFICATION
                </h2>
                <div className="h-0.5 bg-gradient-to-r from-transparent via-cyber-blue to-transparent w-2/3 mx-auto print:bg-black" />
              </div>

              <div className="space-y-4 py-4">
                <p className="text-xs italic text-slate-400 font-mono print:text-black">This is to certify that security officer clearance is granted to</p>
                <h1 className="text-3xl font-extrabold text-white tracking-wide uppercase sm:text-4xl print:text-black font-mono">
                  {selectedCert.userName}
                </h1>
                <p className="text-xs text-slate-400 font-mono max-w-lg mx-auto leading-relaxed print:text-black">
                  for successfully completing the awareness and training curriculum designated as
                </p>
                <h3 className="text-lg font-bold text-cyber-blue uppercase font-mono tracking-wide print:text-black">
                  {selectedCert.courseName}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4 max-w-xl mx-auto pt-8 border-t border-cyber-border/40 text-left text-xs text-slate-400 font-mono print:border-black print:text-black">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase">Verification Serial</p>
                  <p className="text-slate-200 font-bold print:text-black">{selectedCert.certificateId}</p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-[10px] text-slate-500 uppercase">Completion Timestamp</p>
                  <p className="text-slate-200 font-bold print:text-black">
                    {new Date(selectedCert.completionDate).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex justify-between items-end pt-8 max-w-xl mx-auto text-xs text-slate-500 font-mono">
                <div className="text-center space-y-1">
                  <div className="h-6 w-32 border-b border-cyber-border/40 mx-auto print:border-black" />
                  <p className="text-[9px]">Training Coordinator Signature</p>
                </div>
                <div className="h-12 w-12 rounded-full border border-cyber-blue/20 flex items-center justify-center text-cyber-blue shrink-0 print:border-black print:text-black">
                  <ShieldCheck className="h-6 w-6 animate-pulse" />
                </div>
                <div className="text-center space-y-1">
                  <div className="h-6 w-32 border-b border-cyber-border/40 mx-auto print:border-black" />
                  <p className="text-[9px]">Platform Operations Officer</p>
                </div>
              </div>
            </div>

            {/* Print trigger */}
            <div className="flex justify-center pt-2 print:hidden">
              <button
                onClick={handlePrint}
                className="flex items-center space-x-1.5 rounded-lg bg-cyber-blue px-6 py-2.5 text-xs font-bold text-black shadow-neon-blue transition-transform hover:scale-105"
              >
                <Printer className="h-4 w-4" />
                <span>Download / Print Credential</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Certificates;
