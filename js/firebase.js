const firebaseConfig = {
  apiKey: "AIzaSyC6sU_3OgQKi7CwbxUCVB8UroTPVTTKN9s",
  authDomain: "to-do-list-463d9.firebaseapp.com",
  databaseURL: "https://to-do-list-463d9-default-rtdb.firebaseio.com",
  projectId: "to-do-list-463d9",
  storageBucket: "to-do-list-463d9.firebasestorage.app",
  messagingSenderId: "696944606821",
  appId: "1:696944606821:web:f18096cba3fbc2a3cd508c"
};

firebase.initializeApp(firebaseConfig);

window.db = firebase.database();