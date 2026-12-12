import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import ThemeContext, { type Theme } from './contexts/theme'
import Nav from './component/Nav'
import { BrowserRouter, Route, Routes } from 'react-router'
import Loading from './component/Loading'

const Popular = React.lazy(() => import('./component/Popular'))
const Battle = React.lazy(() => import('./component/Battle'))
const Results = React.lazy(() => import('./component/Results'))

function App() {
    const [theme, setTheme] = React.useState<Theme>('light')
    const toggleTheme = () => setTheme((theme) => theme === 'light' ? 'dark' : 'light')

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
                    </div>
                </div>
            </ThemeContext>
        </BrowserRouter>
    )
}


const container = document.getElementById('app')
if (!container) {
    throw new Error('Root element #app not found')
}

createRoot(container).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
)