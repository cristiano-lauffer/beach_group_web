import Header from "../components/uiComponents/Header"
import SecaoCards from "../components/homeComponents/HomeSecaoCards"
import SecaoCoach from "../components/homeComponents/HomeSecaoCoach"
import SecaoTexto from "../components/homeComponents/HomeSecaoTexto"
import Footer from "../components/uiComponents/Footer"
import HomeSecaoCarouselImagens from "../components/homeComponents/HomeSecaoCarouselImagens"

const Home = () => {
    return (
        <div>
            <Header />
            <SecaoTexto />
            <SecaoCards />
            <SecaoCoach />
            <HomeSecaoCarouselImagens />
            <Footer />
        </div>
    )
}

export default Home