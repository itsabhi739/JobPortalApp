import User from '../models/Users.js'
import { Company } from '../models/Companies.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import 'dotenv/config'
import { sendRegisterSuccessMail, sendVerificationOTPMail, sendResetPasswordMail } from '../config/sendMails.js'

const isProduction = process.env.NODE_ENV === 'production';
const getTokenCookieOptions = (maxAgeMs = 60 * 60 * 1000) => ({
    httpOnly: true,
    secure: true,
    sameSite:'none',
    path: '/',
    maxAge: maxAgeMs
});

export const register = async (req, res) => {

    const {username,email,password,phonenumber,role,companyName,companyId,designation,location} = req.body;

    if(!email||!password||!username ||!phonenumber||!role){
        return res.status(400).json({
            success:false,
            message:"Fill all the details to register the user"
        })
    }

    if (role === 'Recruiter' && (!companyName || !designation || !location)) {
        return res.status(400).json({
            success: false,
            message: "Recruiters must provide full name, phone, designation, company, and location"
        })
    }
    try{
        const existingUser = await User.findOne({ $or: [{ email }, { phonenumber }] });
        // An earlier attempt that never finished email verification can be resumed
        // (same email only); anything else is a real duplicate.
        const pendingUser = existingUser && !existingUser.isVerified && existingUser.email === email
            ? existingUser
            : null;
        if(existingUser && !pendingUser){
            return res.status(400).json({
                success:false,
                message:"User already exists!!"
            })
        }
        let recruiterCompany = null;
        if (role === "Recruiter") {
            if (!companyId) {
                recruiterCompany = await Company.findOne({
                    name: {
                        $regex: `^${companyName.trim()}$`,
                        $options: "i"
                    }
                });
                if (!recruiterCompany) {
                    return res.status(404).json({
                        success: false,
                        message: "Company not found. Please create a company profile first.",
                        requiresCompanyProfile: true,
                        companyName
                    });
                }
            } else {
                recruiterCompany = await Company.findById(companyId);
                if (!recruiterCompany) {
                    return res.status(404).json({
                        success: false,
                        message: "Company not found"
                    });
                }
            }
        }
        //password hashing with salt vaue 10
        const hashedPassword = await bcrypt.hash(password,10);
        //generate verification OTP
        const otp = String(Math.floor(100000+Math.random()*900000));

        //creating a new user with OTP
        const newUser = pendingUser || new User({ email });
        newUser.username = username;
        newUser.password = hashedPassword;
        newUser.phonenumber = phonenumber;
        newUser.role = role;
        newUser.profile = {
            ...(pendingUser?.profile?.toObject?.() || {}),
            company: recruiterCompany?._id || null,
            designation: designation || "",
            location: location || ""
        };
        newUser.verifyOtp = otp;
        newUser.verifyOtpExpireAt = Date.now() + (24*60*60*1000);
        await newUser.save();

        if (recruiterCompany) {
            if (!recruiterCompany.userId.includes(newUser._id)) {
                recruiterCompany.userId.push(newUser._id);
                await recruiterCompany.save();
            }
        }

        //send OTP verification email (don't fail registration if email fails)
        try {
            await sendVerificationOTPMail(email, otp);
        } catch (emailError) {
            console.error("Failed to send verification email:", emailError);
        }

        //creating jwt token (temporary, only for verification)
        const jwtToken = jwt.sign({id:newUser._id},process.env.SECRET_KEY,{expiresIn:'1hr'})
        //giving response as saving in cookie
        res.cookie('token',jwtToken, getTokenCookieOptions())

        res.status(201).json({
            success:true,
            message:"User created successfully. Please verify your email with the OTP sent."
        })


    }catch(e){
        return res.status(500).json({
            success:false,
            message: e.message
        })
    }
}

export const login = async(req,res)=>{
    const {email,password} = req.body;
    if(!email || !password){
        return res.status(400).json({
            success:false,
            message:"Email or password is missing"
        })
    }
    try{
        const user = await User.findOne({email});

        if(!user){
            return res.status(400).json({
            success:false,
            message:"User not found"
            })
        }
        const isMatched = await bcrypt.compare(password,user.password)
        if(!isMatched){
            return res.status(400).json({
            success:false,
            message:"Please add the correct password"
            })
        }

        // Check if user email is verified
        if(!user.isVerified){
            // Give the user a short-lived token so the verify-email page can work,
            // and make sure a fresh OTP is mailed.
            const otp = String(Math.floor(100000+Math.random()*900000));
            user.verifyOtp = otp;
            user.verifyOtpExpireAt = Date.now() + (24*60*60*1000);
            await user.save();
            try {
                await sendVerificationOTPMail(user.email, otp);
            } catch (emailError) {
                console.error("Failed to send verification email:", emailError);
            }
            const tempToken = jwt.sign({id:user._id},process.env.SECRET_KEY,{expiresIn:'1hr'})
            res.cookie('token',tempToken, getTokenCookieOptions())
            return res.status(403).json({
                success:false,
                requiresVerification:true,
                message:"Please verify your email first. We've sent a new OTP."
            })
        }

        //creating jwt token
        const jwtToken = jwt.sign({id:user._id},process.env.SECRET_KEY,{expiresIn:'7d'})
        //giving response as saving in cookie
         res.cookie('token',jwtToken, getTokenCookieOptions())

        return res.status(200).json({
            success:true,
            message:"User logged in successfully",
            user:{
                id:user._id,
                username:user.username,
                role:user.role,
                isVerified:user.isVerified
            }
        })

    }catch(e){
        return res.status(500).json({
            success:false,
            message: e.message
        })
    }
}

export const logout = async(req,res)=>{
    try{
        res.clearCookie('token', {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            path: '/'
        })
        return res.status(200).json({
            success:true,
            message:"User loggedout successfully"
        })

    }catch(e){
        return res.status(500).json({
            success:false,
            message: e.message
        })
    }
}

export const verifyEmailOTP = async(req,res)=>{
    try{
        const userId = req.userId;

        // Check if userId exists
        if(!userId){
            return res.status(400).json({
                success:false,
                message:"User not authenticated. Please login again"
            })
        }

        const user = await User.findById(userId);

        // Check if user exists in database
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }

        if(user.isVerified){
            return res.status(403).json({
                success:false,
                message:"User already verified"
            })
        }

        // Resend existing OTP (created during registration)
        if(!user.verifyOtp){
            return res.status(400).json({
                success:false,
                message:"OTP not found. Please register again"
            })
        }

        await sendVerificationOTPMail(user.email, user.verifyOtp);
        return res.status(200).json({success:true,message:"OTP sent successfully"})

    }catch(e){
        console.log("OTP Error:", e.message);
        return res.status(401).json({
            success:false,
            message:"Cannot verify the user",
            error: e.message
        })
    }
}

export const verifyEmail = async(req,res)=>{
    const {otp} = req.body;
    const userId = req.userId;

    if(!userId ||!otp){
        return res.status(400).json({success:false,message:"Email and OTP is required"})
    }

    try{
        const user = await User.findById(userId);
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User not found"
            })
        }

        if(user.verifyOtp === '' || user.verifyOtp !== otp){
            return res.status(400).json({
                success:false,
                message:"Invalid OTP"
            })
        }

        if(user.verifyOtpExpireAt < Date.now()){
            return res.status(400).json({
                success:false,
                message:"OTP has expired"
            })
        }

        user.isVerified = true,
        user.verifyOtp='';
        user.verifyOtpExpireAt=0;
        await user.save();
        // Welcome mail only after verification; never let it break the response.
        sendRegisterSuccessMail(user.email).catch((err)=>console.error("Failed to send welcome email:", err.message));
        return res.status(200).json({
            success:true,
            message:"Account Verified successfully"
        })
    }catch(e){
        return res.status(500).json({
            success:false,
            message:"Failed to verify account"
        })
    }
}
export const SendResetPasswordOTP = async(req,res)=>{
        const {email} = req.body;
        if(!email){
            return res.status(400).json({success:false,message:"Email is required"})
    }
        const user = await User.findOne({email});
        if(!user){
        return res.status(400).json({
                success:false,
                message:"User not found"
        })
    }

    try{
        const otp = Math.floor(100000+Math.random() * 900000)
        user.resetOtp = otp;
        user.resetOtpExpireAt = Date.now() +15*60*1000
        await user.save();
        sendResetPasswordMail(user.email,otp);
        return res.status(200).json({
            success:true,
            message:"Reset Password Mail Sent Successfully"
        })
    }catch(e){
        return res.status(500).json({success:false,message:e.message})
    }
}

export const ResetPassword = async (req,res)=>{
    const {email,otp,newPassword} = req.body;
    if(!otp || !email ||!newPassword){
        return res.status(400).json({
            success:false,
            message:"Missing Details"
        })
    }

    const user = await User.findOne({email});
    if(!user){
        return res.status(401).json({
            success:false,
            message:"User not found"
        })
    }

    if(user.resetOtp === '' ||String(user.resetOtp) !== String(otp)){
        return res.status(400).json({
        success:false,
        message:"Reset OTP is invalid"
        })
    }

    if(user.resetOtpExpireAt<Date.now()){
        return res.json({
            success:false,
            message:"Expired OTP"
        })
    }
    const isSamePassword = await bcrypt.compare(newPassword,user.password);
    if(isSamePassword){
        return res.status(400).json({
            success:false,
            message:"New password and previous password are the same"
        })
    }

    const hashedPassword = await bcrypt.hash(newPassword,10)

    user.password = hashedPassword;
    user.resetOtp = ''
    user.resetOtpExpireAt=0
    await user.save();

   return res.status(200).json({success:true,message:"Password Changed Successfully"})


}


// Register → Password hash → JWT token → Cookie
// Login → Email/Password verify → JWT token → Cookie
// Protected Route → Middleware check JWT → Decode token → Get userId
// Send OTP → Middleware validate → Generate OTP → Email bhejo
// Verify OTP → Check OTP validity → Mark user verified


