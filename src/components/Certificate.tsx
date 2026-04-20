"use client";

import React from "react";

interface CertificateProps {
  internName: string;
  gender?: string;
  registerNo: string;
  collegeName?: string;
  internshipDomain: string;
  startDate: string;
  endDate: string;
  completionPercentage?: number;
  issueDate: string;
  [key: string]: any;
}

/**
 * Certificate Component - Ultra Clean Dynamic Overlay
 * Covers the entire template's dynamic sections with perfect-matching white blocks
 * and re-fills them with high-quality HTML text.
 */
export const Certificate: React.FC<CertificateProps> = ({
  internName,
  gender = "Ms.",
  registerNo,
  collegeName,
  internshipDomain,
  startDate,
  endDate,
  completionPercentage = 80,
  issueDate,
  rating = 4.5,
  ceoName = "Gowtham Krishnamoorthy",
  companyName = "Nutz Technovation Pvt. Ltd",
  companyLocation = "Erode"
}) => {
  // Helper to render rating icons
  const renderRating = (val: number) => {
    const icons = [];
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(val)) {
            icons.push(<NutIcon key={i} fill="#1e293b" />);
        } else if (i - 0.5 <= val) {
            // Half star / partial
            icons.push(<NutIcon key={i} fill="#1e293b" style={{ opacity: 0.6 }} />);
        } else {
            icons.push(<NutIcon key={i} fill="#e2e8f0" />);
        }
    }
    return icons;
  };

  return (
    <div 
      className="certificate-container"
      id="certificate-to-print"
      style={{ 
        position: 'relative',
        width: '1123px',
        aspectRatio: '1.414/1',
        backgroundColor: '#ffffff',
        overflow: 'hidden',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        userSelect: 'none',
        fontFamily: "'Inter', sans-serif" 
      }}
    >
      {/* 1. The Template Image */}
      <img 
        src="/Nutz Internship _page-0001.jpg" 
        alt="Nutz Internship Certificate" 
        style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain'
        }}
      />

      {/* 2. Main Text Mask (Covers original paragraph region) */}
      <div style={{ 
        position: 'absolute', 
        top: '37%', 
        left: '18%', 
        width: '64%', 
        height: '40%', 
        backgroundColor: '#ffffff' 
      }}></div>

      {/* 3. Re-drawn Dynamic Content Area */}
      <div style={{ 
        position: 'absolute', 
        top: '38.5%', 
        left: '50%', 
        transform: 'translateX(-50%)', 
        width: '725px', 
        textAlign: 'center' 
      }}>
        <p style={{ 
            fontSize: '19px', 
            lineHeight: '1.8', 
            fontWeight: 500, 
            letterSpacing: '-0.025em', 
            color: '#1e293b',
            margin: 0
        }}>
          This is to certify that <strong style={{ color: '#0f172a', fontWeight: 900 }}>{gender === 'Mr.' ? 'Mr.' : 'Ms.'} {internName} ({registerNo})</strong>, {collegeName && <span>from <strong style={{ color: '#0f172a', fontWeight: 900 }}>{collegeName}</strong>, </span>}undertook an internship in <strong style={{ color: '#0f172a', fontWeight: 900, textTransform: 'uppercase' }}>{internshipDomain}</strong> at <strong style={{ color: '#0f172a', fontWeight: 900 }}>{companyName}</strong>, {companyLocation}, from <strong style={{ color: '#0f172a', fontWeight: 900 }}>{startDate}</strong>, to <strong style={{ color: '#0f172a', fontWeight: 900 }}>{endDate}</strong>. Throughout {gender === 'Mr.' ? 'his' : 'her'} internship, {gender === 'Mr.' ? 'he' : 'she'} exhibited commendable dedication and a proactive approach to acquiring new skills. {gender === 'Mr.' ? 'His' : 'Her'} performance surpassed our expectations, and {gender === 'Mr.' ? 'he' : 'she'} demonstrated the ability to complete the assigned project module with <strong style={{ color: '#0f172a', fontWeight: 900 }}>{completionPercentage}%</strong> within the stipulated timeframe.
        </p>
        <p style={{ 
            fontSize: '19px', 
            fontWeight: 500, 
            color: '#334155', 
            marginTop: '24px', 
            letterSpacing: '-0.025em',
            margin: '24px 0 0 0'
        }}>
            We wish {gender === 'Mr.' ? 'him' : 'her'} all the best for {gender === 'Mr.' ? 'his' : 'her'} upcoming career.
        </p>

        {/* Rating Display */}
        <div style={{ 
            marginTop: '32px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '16px' 
        }}>
            <span style={{ 
                fontSize: '12px', 
                fontWeight: 900, 
                color: '#94a3b8', 
                textTransform: 'uppercase', 
                letterSpacing: '0.3em' 
            }}>Rating:</span>
            <div style={{ display: 'flex', gap: '6px' }}>
                {renderRating(rating)}
            </div>
        </div>
      </div>

      {/* 4. Precision Date Section - Perfectly Aligned (Eliminates Back Text) */}
      <div style={{ position: 'absolute', bottom: '55px', right: '195px', width: '250px', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 100 }}>
          {/* Mask for date numbers */}
          <div style={{ 
            position: 'absolute', 
            top: '0px', 
            width: '140px', 
            height: '35px', 
            backgroundColor: '#ffffff', 
            zIndex: -1 
          }}></div>
          
          <p style={{ 
            fontSize: '18px', 
            fontWeight: 800, 
            color: '#1e293b', 
            letterSpacing: '0.1em', 
            margin: '0 0 16px 0',
            lineHeight: 1
          }}>{issueDate}</p>

          {/* Mask for 'Date' label area if needed - Template likely has it slightly lower */}
          <div style={{ 
            position: 'absolute', 
            top: '32px', 
            width: '100px', 
            height: '25px', 
            backgroundColor: '#ffffff', 
            zIndex: -1 
          }}></div>

          <p style={{ 
            fontSize: '10px', 
            fontWeight: 700, 
            color: '#94a3b8', 
            textTransform: 'uppercase', 
            letterSpacing: '0.4em',
            margin: 0
          }}>Issued Date</p>
      </div>

      {/* 5. Verification QR Code (Top Right) */}
      <div style={{ 
        position: 'absolute', 
        top: '60px', 
        right: '60px', 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        gap: '8px' 
      }}>
          <div style={{ 
            padding: '6px', 
            backgroundColor: '#ffffff', 
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            border: '1px solid #f1f5f9'
          }}>
            <a 
              href={(typeof window !== 'undefined' ? window.location.origin : '') + '/verify/' + registerNo} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ display: 'block' }}
            >
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent((typeof window !== 'undefined' ? window.location.origin : '') + '/verify/' + registerNo)}`} 
                  alt="Verification QR" 
                  style={{ width: '80px', height: '80px', cursor: 'pointer', display: 'block' }}
                />
            </a>
          </div>
          <p style={{ 
            fontSize: '8px', 
            fontWeight: 800, 
            color: '#94a3b8', 
            textTransform: 'uppercase', 
            letterSpacing: '0.2em' 
          }}>Verify Certificate</p>
      </div>

    </div>
  );
};

// Custom Nut Icon (resembling Nutz logo)
const NutIcon = ({ className, fill, style }: { className?: string, fill?: string, style?: any }) => (
    <svg 
        width="22" 
        height="22" 
        viewBox="98 0 49 54" 
        className={className} 
        fill="none" 
        style={style}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path 
            fillRule="evenodd" 
            clipRule="evenodd" 
            d="M102.23,36.3c11.66-3.13,22.53-7.84,32.45-14.97.3.75.63,1.41.81,2.08,1.01,3.92,1.72,7.9,1.78,11.94.1,5.7-.55,11.28-2.97,16.55-.69,1.52-1.45,2.26-3.35,2.26-7.64-.02-14.14-2.83-19.9-7.62-3.5-2.89-6.47-6.37-8.81-10.24h0Z"
            fill={fill || '#1e293b'} 
        />
        <path 
            fillRule="evenodd" 
            clipRule="evenodd" 
            d="M137.79,13.06c-8.12,7.82-28.35,18.09-37.38,18.93,1.25-7.29,4.81-13.13,10.67-17.6l-.18-.22c-1.19.95-2.42,1.86-3.54,2.89-4.22,3.98-6.81,8.89-8.06,14.55-.08.34-.4.65-.73.91-.87-3.21-.16-6.12,1.15-8.91,1.7-3.62,4.43-6.41,7.36-9.03.89-.81,1.84-1.58,2.83-2.28.65-.44.75-.91.57-1.64-.67-2.65-.95-5.29-.38-8,.22-1.07.46-2.08,1.74-2.45,1.45-.38,2.83-.26,4.08.55.18.12.16.83,0,1.13-1.09,1.96-1.8,4.12-2.1,6.37-.06.57,0,1.15,0,1.8,1.88-.38,3.66-.81,5.44-1.11,4.18-.73,8.37-1.03,12.51.3,2.34.75,4.41,1.96,6.04,3.82Z"
            fill={fill || '#1e293b'} 
        />
        <path 
            fillRule="evenodd" 
            clipRule="evenodd" 
            d="M138.8,18.15c4.1,12.27,4.2,23.9-4.12,34.53.42-.85.87-1.68,1.27-2.53,2.47-5.03,3.35-10.41,3.35-15.94.02-3.9-.42-7.78-1.31-11.58-.16-.67-.32-1.35-.67-1.94-.44-.75-.38-1.23.36-1.68.38-.28.75-.57,1.11-.87h0Z"
            fill={fill || '#1e293b'} 
        />
    </svg>
);

