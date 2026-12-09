import {BrowserRouter,Routes,Route} from "react-router-dom";

import Login from "./pages/Login.jsx"
import Register from "./pages/Register.jsx"
import Dashboard from "./pages/Dashboard.jsx"
import Analytics from "./pages/Analytics.jsx"
import Expenses from "./pages/Expenses.jsx"
import ProtectedRoute from "./components/ProtectedRoute.jsx";

function App(){
  return(
      <BrowserRouter>
        <Routes>
            {/*public routes*/}
          <Route path="/" element={<Login />}/>
          <Route path="/Register" element={<Register />}/>

            {/*protected routes*/}
            <Route element={<ProtectedRoute/>}>
                <Route path="/Dashboard" element={<Dashboard />}/>
                <Route path="/Expenses" element={<Expenses />}/>
                <Route path="/Analytics" element={<Analytics />}/>
            </Route>
        </Routes>
      </BrowserRouter>
  )
}

export default App