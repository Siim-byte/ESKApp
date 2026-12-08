import * as express from "express";
import { Op } from "sequelize";
import { db } from "../db.ts";
import Utilities from "./Utilities.ts";
import JWT from "jsonwebtoken";

const AuthenticationsController = {
    async newToken(req: express.Request, res: express.Response) {

        // vaata kas staff on.
        const requiredFields = ["Email", "Password_hash"];
        const missingFields = requiredFields.filter(
            field => !req.body?.[field]
        );
        // kui ei, kisa anonüümselt
        if (missingFields.length > 0) {
            return res.status(400).send({
                error: "Some or all parameters are missing"
            });
        }
        // tekita 2 muutujat, sinna omista parameetrid req.bodyst
        const { Email, Password_hash } = req.body;

        // kui neid pole, kisa veelkord anonüümselt
        if (typeof Email !== "string" || typeof Password_hash !== "string") {
            return res.status(400).send({
                error: "Some or all parameters are invalid"
            });
        }

        // otsi kasutajat (nii emaili kui ka display_name järgi)
        const user = await db.users.findOne({
            where: {
                [Op.or]: [
                    { email: Email },
                    { display_name: Email }
                ]
            }
        });

        // kui kasutajat pole, kisa veel uuesti anonüümselt
        if (!user) {
            return res.status(401).send({
                error: "Some or all parameters are invalid"
            });
        }

        const plainUser = user.get({ plain: true });

        // kontrolli kas parool on vastavuses hashiga
        const passwordMatches = await Utilities.letMeIn(Password_hash, plainUser.password_hash);

        // kui ei, kisa jälle anonüümselt
        if (!passwordMatches) {
            return res.status(401).send({
                error: "Some or all parameters are invalid"
            });
        }
        // otsi sekret
        const secret = process.env.JWT_SECRET;
        // kui sekretit pole, siis serveri error
        if (!secret) {
            return res.status(500).send({
                error: "JWT secret is not configured, contact system admin - kristjan.kivikangur@techno.ee or jyri.vaitmaa@techno.ee"
            });
        }
        // genereeri JWT
        const newToken = JWT.sign(
            {},
            secret,
            {
                subject: String(plainUser.id),
                expiresIn: "1h",
                algorithm: "HS256"
            }
        );
        res.cookie("accessToken", newToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 60 * 60 * 1000,
            path: "/"
        });
        return res.status(200).send({
            message: "Login Successful.",
            user: {
                id: plainUser.id,
                display_name: plainUser.display_name,
                email: plainUser.email,
                role: plainUser.role
            }
        });

    },

    async refreshToken(req: express.Request, res: express.Response) {
        const user = await db.users.findByPk(res.locals.userId);
        if (!user) {
            return res.status(401).send({
                error: "User who this session belonged to no longer exists"
            });
        }
        const plainUser = user.get({ plain: true });
        return res.status(200).send({
            id: plainUser.id,
            display_name: plainUser.display_name,
            email: plainUser.email,
            role: plainUser.role
        });
    },

    async invalidateToken(req: express.Request, res: express.Response) {
        res.clearCookie("accessToken", {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            path: "/"
        });
        return res.status(200).send({
            message: "You have been logged out."
        });
    }
};

export default AuthenticationsController;
