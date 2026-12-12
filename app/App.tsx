import React from 'react'
import ThemeContext, { type Theme } from './contexts/theme'
import Footer from './component/Footer'
import Nav from './component/Nav'
import { BrowserRouter, Route, Routes } from 'react-router'
import Loading from './component/Loading'

const Popular = React.lazy(() => import('./component/Popular'))
const Battle = React.lazy(() => import('./component/Battle'))
const Results = React.lazy(() => import('./component/Results'))

export default function App() {
    const [theme, setTheme] = React.useState<Theme>('light')
    const toggleTheme = () => setTheme((theme) => (theme === 'light' ? 'dark' : 'light'))

    return (
        <BrowserRouter>
            <ThemeContext value={theme}>
                <div className={theme}>
                    <div className='container'>
                        <Nav toggleTheme={toggleTheme} />
                        <React.Suspense fallback={<Loading />}>
                            <Routes>
                                <Route path='/' element={<Popular />} />
                                <Route path='/battle' element={<Battle />} />
                                <Route path='/battle/results' element={<Results />} />
                                <Route path='*' element={<h1>404</h1>} />
                            </Routes>
                        </React.Suspense>
                        <Footer />
                    </div>
                </div>
            </ThemeContext>
        </BrowserRouter>
    )
}
