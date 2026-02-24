import { Toaster } from 'react-hot-toast';
import '../app/globals.css';
import '../styles/Dashboard.css';

function MyApp({ Component, pageProps }) {
  return (
    <>
      <Component {...pageProps} />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#334155',
            color: '#fff',
          },
        }}
      />
    </>
  );
}

export default MyApp;
