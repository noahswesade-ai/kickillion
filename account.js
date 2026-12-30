import {verified} from './analytics.js'
import {skipInvite} from './guest.js'
import {createClient} from '@supabase/supabase-js'
export function connect(session){
 const client=createClient('https://cwmyyydmekfcyihisqaz.supabase.co','sb_publishable_RLTv9ZD20siVljBXQXdfIA_1VkNv7j8',{
  auth:{persistSession:true,autoRefreshToken:true,storageKey:'kickillion-auth-v1',flowType:'pkce',detectSessionInUrl:false}
 })
 setupAccount(client.auth,document)
 client.auth.onAuthStateChange((_,s)=>setTimeout(()=>session(client,s?.user?.id||null),0))
}
export function setupAccount(auth,doc){
 const $=id=>doc.getElementById(id)
 const open=$('account'),panel=$('login'),email=$('email'),code=$('otp'),submit=$('authSubmit'),msg=$('authMessage')
 let joining=false,address='',user=null
 function render(){
  open.textContent=user?'Account':'Sign in'
  email.disabled=email.hidden=!!user||!!address
  code.disabled=code.hidden=!!user||!address
  $('changeEmail').hidden=code.hidden
  $('authTitle').textContent=user?'Your account':address?'Check your email':joining?'Start your career':'Sign in or join'
  submit.classList?.toggle('join',joining&&!user)
  submit.textContent=user?'Sign out':address?'Verify code':'Send email code'
  msg.textContent=user?'Signed in as '+user.email:address?'Enter the code sent to '+address+'. No code? Check your spam or junk folder.':joining?'Earn XP from daily games and unlock kits, boots and shirt numbers. Free to join. Already playing? Use the same email. Check spam or junk for your code.':'Verifying a new email creates a free account. Check spam or junk if the code is missing.'
 }
 auth.onAuthStateChange((event,session)=>{
  user=session?.user||null
  if(user||event==='SIGNED_OUT'){address='';code.value='';email.value=''}
  render()
 })
 open.hidden=false
 open.onclick=()=>{joining=open.dataset?.join==='yes';if(!user)skipInvite();render();panel.showModal();if(!user)(address?code:email).focus()}
 $('dismissAuth').onclick=()=>panel.close()
 $('changeEmail').onclick=()=>{address='';code.value='';render();email.focus()}
 $('loginForm').onsubmit=async e=>{
  e.preventDefault()
  if(submit.disabled)return
  const target=email.value.trim()
  const verifying=!!address,logout=!!user
  submit.disabled=$('changeEmail').disabled=true
  msg.textContent='Please wait…'
  try{
   const {error,data}=logout?await auth.signOut({scope:'local'}):verifying?
    await auth.verifyOtp({email:address,token:code.value.trim(),type:'email'}):
    await auth.signInWithOtp({email:target,options:{shouldCreateUser:true}})
   if(error)throw error
   if(logout){user=null;address='';panel.close()}
   else if(verifying){if(!data?.session)throw Error();user=data.session.user;verified(user);address='';code.value='';email.value=''}
   else address=target
   render()
   if(address&&panel.open)code.focus()
  }catch(err){
   msg.textContent=err?.status===429?'Too many requests. Wait a minute and try again.':logout?'Could not sign out. Try again.':verifying?'Could not verify this code. Check your spam or junk folder for the latest code.':'Email unavailable. Try again later or play as a guest.'
  }finally{submit.disabled=$('changeEmail').disabled=false}
 }
}
