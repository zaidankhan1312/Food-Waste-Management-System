import React from 'react'
import Navbar from '../Components/Home/Navbar'
import Hero from '../Components/Home/Hero'
import About from '../Components/Home/About'
import Food from '../Components/Home/Food'
import Team from '../Components/Home/Team'
import Contact from '../Components/Home/Contact'
import { useAuth } from "../context/ContextApi";
import Footer from '../Components/Home/Footer'

const Home = () => {

  return (
    <div>
    <Navbar />

    
    <Hero/>
    <Food />
    <About/>
    
    <Team />
    <Contact/>
    <Footer/> 
    </div>
  )
}

export default Home
