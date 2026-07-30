import { useReferrals } from "./hooks/useReferrals";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import NewReferral from "./pages/NewReferral";
import Layout from "./components/Layout";

function App() {
  const { loading, error } = useReferrals();

  if (loading)
    return (
      <div className="p-8 text-center text-slate-500">
        Loading referrals...
      </div>
    );

  if (error)
    return (
      <div className="p-8 text-center text-red-600">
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
