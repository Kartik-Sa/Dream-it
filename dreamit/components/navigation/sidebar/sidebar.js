"use client";
import style from "./sidebar.module.css"
function Sidebar({open,close}){
    return (
        <>
        <div
        className={`${style.overlay} ${open ? style.show : ""}`}
        onClick={close}
      ></div>
        <aside className={`${style.sidebar} ${open?style.open:''}`}>
            <button onClick={close} className={style.close}>✕</button>
            <h2>Sign In for more features</h2>
        </aside>
        </>
    )
}

export default Sidebar;