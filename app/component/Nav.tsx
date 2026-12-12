import React from 'react';
import ThemeContext from '../contexts/theme'
import { NavLink } from 'react-router'

type NavProps = {
    toggleTheme: () => void
}

const activeStyle = {
    color: 'rgb(187, 46, 31)'
}

const navLinkStyle = ({ isActive }: { isActive: boolean }) => isActive ? activeStyle : undefined

export default function Nav({ toggleTheme }: NavProps) {

    const theme = React.useContext(ThemeContext)

    return (
        <nav className='row space-between'>
            <ul className='row nav'>
                <li>
                    <NavLink
                        to='/'
                        end
                        style={navLinkStyle}
                        className='nav-link'>
                        Popular
                            </NavLink>
                </li>
                <li>
                    <NavLink
                        to='/battle'
                        style={navLinkStyle}
                        className='nav-link'>
                        Battle
                                </NavLink>
                </li>
            </ul>
            <button
                style={{ fontSize: 30 }}
                className='btn-clear'
                onClick={toggleTheme}>
                {theme === 'light' ? '🔦' : '💡'}
            </button>
        </nav>
    )
}