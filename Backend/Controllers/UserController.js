const User = require('../Models/UserModels.js');
const bcrypt = require('bcrypt');
const saltRounds = 5;
const signup = async(req, res) => {
    try {
        const {fullname, email, password } = req.body;
        const userExist = await User.findOne({email});
        if(userExist){
            return res.status(400).json({message : "User already exists"});
        }
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const newUser = new User({
            fullname : fullname, 
            email : email,
            password : hashedPassword});
        await newUser.save();
        res.status(200).json({
            message : "User created successfully",
            user : {
                _id: newUser._id,
                fullname: newUser.fullname,
                email: newUser.email
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

const login = async(req, res) => {
    try {
        const {email, password} = req.body;
        const userExit = await User.findOne({email})
        if(!userExit){
            return res.status(400).json({message : "User not found"});
        }
        const isMatch = await bcrypt.compare(password, userExit.password);
        if(!isMatch){
            return res.status(400).json({message : "Incorrect password"});
        }
        else{
            res.status(200).json({message : "Login successful", user: {
                _id: userExit._id,
                fullname: userExit.fullname,
                email: userExit.email
            }});
        }
        
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

module.exports = { signup, login };