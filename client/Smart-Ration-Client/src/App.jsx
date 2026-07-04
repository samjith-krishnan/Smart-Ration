import {BrowserRouter, Route, Routes} from 'react-router-dom'
import './App.css'
import AdminDashboard from './components/Admin/AdminDashboard'
import Login from './components/Login'
import ForgetPasswordEmail from './components/FogetpasswordEmail'
import UserDashboard from './components/User/UserDashboard'
import LandingPage from './components/LandingPage'
import { ToastContainer } from 'react-toastify'
import AuthRouter from './components/AuthRouter'

function App() {
  

  return (
    <>
      <BrowserRouter>
       <ToastContainer position="bottom-right" autoClose={2000} />
      <Routes>
        <Route element={<AuthRouter/>}>
        <Route path='/admin' element={<AdminDashboard/>}/>
        <Route path='/user' element={<UserDashboard/>}/>
        </Route>

        <Route path='/' element={<LandingPage/>}/>
        <Route path='/login' element={<Login/>}/>
        <Route path='/forgotpassword' element={<ForgetPasswordEmail/>}/>
      </Routes>
      </BrowserRouter>
       
    </>
  )
}

export default App
