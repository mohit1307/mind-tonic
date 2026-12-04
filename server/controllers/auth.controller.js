const authService = require('../services/auth.service');
const apiResponse = require('../utils/apiResponse');

class AuthController {
  async register(req, res, next) {
    try {
      const data = await authService.register(req.body);
      return apiResponse.created(res, data, data.message || 'Registration successful');
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const data = await authService.login(req.body);
      return apiResponse.success(res, data, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  async demoLogin(req, res, next) {
    try {
      const data = await authService.demoLogin(req.body.role);
      return apiResponse.success(res, data, `Signed in to ${req.body.role} demo account`);
    } catch (error) {
      next(error);
    }
  }

  async resendConfirmation(req, res, next) {
    try {
      const result = await authService.resendConfirmation(req.body);
      return apiResponse.success(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }

  async forgotPassword(req, res, next) {
    try {
      const result = await authService.forgotPassword(req.body);
      return apiResponse.success(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;
      const data = await authService.refreshToken(refreshToken);
      return apiResponse.success(res, data, 'Token refreshed successfully');
    } catch (error) {
      next(error);
    }
  }

  async logout(req, res, next) {
    try {
      await authService.logout(req.user.id, req.accessToken);
      return apiResponse.success(res, null, 'Logged out successfully');
    } catch (error) {
      next(error);
    }
  }

  async getMe(req, res, next) {
    try {
      const user = await authService.getProfile(req.user.id, {
        ...req.user,
        accessToken: req.accessToken,
      });
      return apiResponse.success(res, { user }, 'Profile retrieved');
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const user = await authService.updateProfile(req.user.id, req.body, {
        ...req.user,
        accessToken: req.accessToken,
      });
      return apiResponse.success(res, { user }, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      const result = await authService.changePassword(
        req.user.id,
        req.user.email,
        currentPassword,
        newPassword
      );
      return apiResponse.success(res, result, 'Password updated successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
