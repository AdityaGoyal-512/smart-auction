import { Toaster } from 'react-hot-toast';

const NotificationToast = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: 'rgba(20, 20, 35, 0.95)',
          color: '#f0f0f5',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          borderRadius: '12px',
          backdropFilter: 'blur(20px)',
          fontSize: '0.9rem',
          fontFamily: 'Inter, sans-serif',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
        },
        success: {
          iconTheme: {
            primary: '#00b894',
            secondary: '#f0f0f5',
          },
        },
        error: {
          iconTheme: {
            primary: '#e17055',
            secondary: '#f0f0f5',
          },
        },
      }}
    />
  );
};

export default NotificationToast;
