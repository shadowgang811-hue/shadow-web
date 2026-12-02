const form=document.getElementById("loginForm");
const password=document.getElementById("password");
const message=document.getElementById("loginMessage");
const button=document.getElementById("loginButton");
document.getElementById("togglePassword").addEventListener("click",event=>{
  const visible=password.type==="password";
  password.type=visible?"text":"password";
  event.currentTarget.textContent=visible?"Hide":"Show";
  event.currentTarget.setAttribute("aria-label",visible?"Hide password":"Show password");
});
form.addEventListener("submit",async event=>{
  event.preventDefault();
  message.textContent="";
  button.disabled=true;
  button.textContent="Checking password…";
  try{
    const response=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({password:password.value}),cache:"no-store"});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Could not sign in.");
    window.location.replace("/admin/");
  }catch(error){message.textContent=error.message;password.select();}
  finally{button.disabled=false;button.innerHTML='Unlock workspace <span>→</span>';}
});
