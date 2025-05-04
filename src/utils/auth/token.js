import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';


dotenv.config({
  path: './.env',
});

export const setToken=(id,res)=>{
  const token=jwt.sign({userId:id},process.env.JWT_SECRET,{
    expiresIn:'7d',
  });
  const options={
    expires:new Date(Date.now()+30*24*60*60*1000),
    httpOnly:true,
  };
  res.cookie('token',token,options);
}

export const removeToken=(res)=>{
  const options={
    expires:new Date(Date.now()),
    httpOnly:true,
  };
  res.cookie('token',null,options);
}