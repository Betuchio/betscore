function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="12" r="10" />
          </svg>
          <span>LiveScore</span>
        </div>
        <nav className="nav">
          <a href="#" className="nav-link active">Football</a>
          <a href="#" className="nav-link">Favorites</a>
        </nav>
      </div>
    </header>
  )
}

export default Header
