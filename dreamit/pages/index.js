import DreamItDashboard from "@/components/data/jobs";
import Content from "@/components/Homepage/intro";
import Navigation from "@/components/navigation/nav"

function MainPage(){
  return (
    <>
      <Navigation/>
      <Content />
      <DreamItDashboard/>
    </>
  )
}

export default MainPage;