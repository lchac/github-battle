import React from 'react'

type LoadingProps = {
    text?: string
    speed?: number
}

export default function Loading({ text = 'Loading', speed = 300 }: LoadingProps) {
    const [content, setContent] = React.useState(text)

    React.useEffect(() => {
        const id = window.setInterval(() => {
            setContent((content) => (content === `${text}...` ? text : `${content}.`))
        }, speed)

        return () => window.clearInterval(id)
    }, [text, speed])

    return (
        <p
            style={{
                fontSize: '35px',
                position: 'absolute',
                left: '0',
                right: '0',
                marginTop: '20px',
                textAlign: 'center',
            }}
        >
            {content}
        </p>
    )
}
