  import { Router } from "express";
  import { loginSChema, registerSchema } from "../validation/auth.schema.ts";
  import { validateSchema } from "../middleware/validate.ts";
  import { registerController } from "../controller/register.controller.ts";
  import { loginController } from "../controller/login.controller.ts";
  import { logoutController } from "../controller/logout.controller.ts";
  import { checkAuth } from "../middleware/checkAuth.ts";
  import { meController } from "../controller/me.controller.ts";
  export const authRouter = Router();

  authRouter.post(
    "/register",
    validateSchema(registerSchema),
    registerController,
    (_req, res) => {
      res.status(201).json({
        message: "Register validation successful",
      });
    },
  );

  authRouter.post(
    "/login",
    validateSchema(loginSChema),
    loginController,
    (_req, res) => {
      res.status(201).json({
        message: "Login successful",
      });
    },
  );

  authRouter.post("/logout", logoutController);
  authRouter.get("/me", checkAuth, meController);
