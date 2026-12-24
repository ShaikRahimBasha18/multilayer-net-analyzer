// // import React from 'react';
// // import ReactDOM from 'react-dom/client';
// // import App from './components/App';
// // import './index.css';

// // const root = ReactDOM.createRoot(document.getElementById('root'));
// // root.render(
// //   <React.StrictMode>
// //     <App />
// //   </React.StrictMode>
// // );
// // ✅ CORRECT - App.js is in src/ folder
// import React from 'react';
// import ReactDOM from 'react-dom/client';  // React 18
// import App from './App';  // ← No "components/" needed
// import './index.css';

// const root = ReactDOM.createRoot(document.getElementById('root'));
// root.render(<App />);
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
