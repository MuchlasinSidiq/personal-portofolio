import HeroImage from "/assets/hero-img.webp";

const Image = {
  HeroImage,
};

export default Image;

import Tools1 from "/assets/tools/vscode.png";
import Tools2 from "/assets/tools/reactjs.png";
import Tools3 from "/assets/tools/nextjs.png";
import Tools4 from "/assets/tools/tailwind.png";
import Tools6 from "/assets/tools/js.png";
import Tools7 from "/assets/tools/nodejs.png";
import Tools8 from "/assets/tools/github.png";
import Tools10 from "/assets/tools/canva.png";
import Tools11 from "/assets/tools/figma.png";
import Tools13 from "/assets/tools/firebase.png";
import Tools14 from "/assets/tools/html.png";
import Tools15 from "/assets/tools/css.png";
import Tools18 from "/assets/tools/vite.png";
import Tools19 from "/assets/tools/mysql.png";

export const listTools = [
  {
    id: 1,
    gambar: Tools1,
    nama: "Visual Studio Code",
    ket: "Code Editor",
    dad: "100",
  },
  {
    id: 2,
    gambar: Tools2,
    nama: "React JS",
    ket: "Framework",
    dad: "200",
  },
  {
    id: 3,
    gambar: Tools3,
    nama: "Next JS",
    ket: "Framework",
    dad: "300",
  },
  {
    id: 4,
    gambar: Tools4,
    nama: "Tailwind CSS",
    ket: "Framework",
    dad: "400",
  },
  {
    id: 6,
    gambar: Tools6,
    nama: "Javascript",
    ket: "Language",
    dad: "500",
  },
  {
    id: 7,
    gambar: Tools7,
    nama: "Node JS",
    ket: "Javascript Runtime",
    dad: "600",
  },
  {
    id: 8,
    gambar: Tools8,
    nama: "Github",
    ket: "Repository",
    dad: "700",
  },
  {
    id: 10,
    gambar: Tools10,
    nama: "Canva",
    ket: "Design App",
    dad: "800",
  },
  {
    id: 11,
    gambar: Tools11,
    nama: "Figma",
    ket: "Design App",
    dad: "900",
  },
  {
    id: 13,
    gambar: Tools13,
    nama: "Firebase",
    ket: "Framework",
    dad: "1000",
  },
  {
    id: 14,
    gambar: Tools14,
    nama: "HTML",
    ket: "Language",
    dad: "1100",
  },
  {
    id: 15,
    gambar: Tools15,
    nama: "CSS",
    ket: "Language",
    dad: "1200",
  },
  {
    id: 18,
    gambar: Tools18,
    nama: "Vite",
    ket: "Framework",
    dad: "1300",
  },
  {
    id: 19,
    gambar: Tools19,
    nama: "MySql",
    ket: "Framework",
    dad: "1400",
  },
];

import Proyek1 from "/assets/proyek/proyek1.jpg";
import Proyek2 from "/assets/proyek/proyek2.jpg";
import Proyek3 from "/assets/proyek/proyek3.jpg";
import Proyek4 from "/assets/proyek/proyek4.jpg";
import Proyek5 from "/assets/proyek/proyek5.jpg";
import Proyek6 from "/assets/proyek/proyek6.jpg";

export const listProyek = [
  {
    id: 1,
    image: Proyek1,
    title: "Noor App",
    subtitle: "A mobile application designed to support daily Islamic activities.",
    fullDescription: "A mobile Islamic application designed to help Muslims with their daily religious activities. Noor App provides various useful features such as prayer times, daily prayers and duas, digital tasbih, and other Islamic resources. The application is designed to make it easier for users to access and practice Islamic activities in a simple, modern, and accessible way",
    borderColor: "#3B82F6",
    gradient: "linear-gradient(145deg, #3B82F6, #000)",
    url: "https://github.com/MuchlasinSidiq/noor-app",
    dad: "100",
  },
  {
    id: 2,
    image: Proyek2,
    title: "Network Attack Dashboard (Network Attack Monitoring Simulation)",
    subtitle: "A real-time network attack monitoring and simulation dashboard.",
    fullDescription: "A network attack monitoring and simulation dashboard designed to monitor network activity and detect potential cyber attacks in real time. The system simulates and visualizes various types of attacks, including Brute Force, DDoS, and other network threats. It provides real-time monitoring, attack detection, traffic analysis, and the ability to block suspicious attacks, helping users understand and respond to network security threats effectively.",
    borderColor: "#10B981",
    gradient: "linear-gradient(180deg, #10B981, #000)",
    url: "https://github.com/MuchlasinSidiq/ssg-netwatch",
    dad: "200",
  },
  {
    id: 3,
    image: Proyek3,
    title: "Restaurant Order Management System",
    subtitle: "A web-based restaurant order management system designed to simplify and manage the ordering process efficiently.",
    fullDescription: "A web-based restaurant order management system developed to manage customer orders, menu items, and the overall ordering process efficiently. The system is designed to help restaurant staff organize incoming orders and improve service efficiency through a simple and user-friendly interface. This project demonstrates the implementation of a digital ordering system that integrates frontend and backend technologies to support restaurant operations.",
    borderColor: "#3B82F6",
    gradient: "linear-gradient(145deg, #3B82F6, #000)",
    url: "https://github.com/MuchlasinSidiq/restaurant-order-management-system",
    dad: "300",
  },
  {
    id: 4,
    image: Proyek4,
    title: "Stock Streaming Dashboard",
    subtitle: "A real-time stock streaming dashboard that displays live market data, price movements, and stock analytics using API integration.",
    fullDescription: "An interactive web portfolio showcasing my professional journey, skills, and projects. Designed with a clean yet modern aesthetic, the portfolio highlights my technical expertise in web development, software engineering, and IoT. The site also serves as a central hub for potential employers and collaborators to explore my works, reflecting both my creativity and technical precision.",
    borderColor: "#10B981",
    gradient: "linear-gradient(180deg, #10B981, #000)",
    url: "https://github.com/MuchlasinSidiq/stock-stream",
    dad: "400",
  },
  {
    id: 5,
    image: Proyek5,
    title: "Personal Web Portfolio",
    subtitle: "A modern personal portfolio website showcasing my profile, skills, projects, and contact information.",
    fullDescription: "A modern and interactive personal web portfolio designed to showcase my professional profile, technical skills, and development projects. The website includes an About section that introduces my background and experience, a Skills section highlighting my technical expertise, a Projects section presenting my completed works, and a Contact section for potential employers, clients, and collaborators. The portfolio is designed with a clean, responsive, and modern interface to provide an engaging user experience across desktop and mobile devices.",
    borderColor: "#3B82F6",
    gradient: "linear-gradient(145deg, #3B82F6, #000)",
    url: "https://github.com/MuchlasinSidiq/personal-portofolio",
    dad: "500",
  },
  {
    id: 6,
    image: Proyek6,
    title: "App todo",
    subtitle: "An application for managing tasks and schedule reminders to help users organize their daily activities.",
    fullDescription: "A Todo application designed to help users manage tasks, organize schedules, and set reminders for daily activities. The application features a modern and simple interface that allows users to easily add, edit, complete, and delete tasks and schedule reminders. The project focuses on providing a user-friendly experience and helping users stay organized and avoid missing important tasks or schedules.",
    borderColor: "#10B981",
    gradient: "linear-gradient(180deg, #10B981, #000)",
    url: "https://github.com/MuchlasinSidiq/todo-app",
    dad: "600",
  },
];