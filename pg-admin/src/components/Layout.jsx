import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import { Outlet } from "react-router-dom";

export default function Layout({ children }) {
    return (
        <div className="flex">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-screen">
                <Header />
                <main className="flex-1 bg-gray-50 p-6">
                    <Outlet />

                </main>
                <Footer />
            </div>
        </div>
    );
}
