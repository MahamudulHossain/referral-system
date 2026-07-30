
import { useReferrals } from "./hooks/useReferrals";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import NewReferral from "./pages/NewReferral";
function App() {
  const {
    loading,
    error,
  } = useReferrals();

  if (loading)
    return (
      <div className="p-8 text-center dark:text-gray-200">
        Loading referrals...
      </div>
    );

  if (error)
    return (
      <div className="p-8 text-center text-red-600 dark:text-red-400">
        {error}
      </div>
    );

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/referrals/new" element={<NewReferral />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;