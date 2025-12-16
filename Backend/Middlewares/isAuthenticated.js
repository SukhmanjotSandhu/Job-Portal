import jwt from "jsonwebtoken";

const isAuthenticated = async(req, res, next) => {
    try{
        const token  = req.cookies.token;
        if(!token){
            return res.status(401).json({
                message: "Unauthorized access. No token provided.",
                success: false
            });
        }
        const decoded = await jwt.verify(token, process.env.SECRET_KEY);
        if(!decoded){
            return res.status(401).json({
                message: "Unauthorized access. Invalid token.",
                success: false
            });
        }
        req.id =  decoded.userid;
        next();
    }
    catch(error){
        console.error("Authentication error:", error);
        return res.status(500).json({
            message: "Internal server error.",
            success: false
        });
    }
}
export default isAuthenticated;