import bcrypt from 'bcrypt';
import { UserDocument, UserModel, UserRole } from './user.model';
import { userService } from './user.service';

jest.mock('bcrypt', () => ({
    hash: jest.fn(),
}));

jest.mock('./user.model', () => ({
    UserRole: {
        ADMIN: "admin",
        USER: "user"
    },
    UserModel: {
        create: jest.fn(),
        findOne: jest.fn(),
        findOneAndUpdate: jest.fn(),
        find: jest.fn(),
        findById: jest.fn(),
        findByIdAndUpdate: jest.fn(),
    },
}));

describe("UserService", () => {
    let userInput: {
        name: string;
        email: string;
        password: string;
    };

    beforeEach(() => {
        jest.restoreAllMocks();
        userInput = {
            name: 'John Doe',
            email: 'john@doe.com',
            password: 'password123',
        };
    });


    it("should create a new user", async () => {

        const hashedPassword = "hashedPassword123";
        const mockCreatedUser = {
            ...userInput,
            _id: "12345",
            createdAt: new Date(),
            updatedAt: new Date(),
            roles: [UserRole.USER]
        }


        jest.spyOn(userService, "findByEmail").mockResolvedValue(null);
        (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
        (UserModel.create as jest.Mock).mockResolvedValue(mockCreatedUser);

        const result = await userService.create(userInput);

        expect(bcrypt.hash).toHaveBeenCalledWith(userInput.password, 10);
        expect(UserModel.create).toHaveBeenCalledWith({ ...userInput, password: hashedPassword });
        expect(result).toEqual(mockCreatedUser);

    })

    it("should throw error if the user already exists", async () => {
        jest.spyOn(userService, "findByEmail").mockResolvedValue({
            ...userInput
        } as UserDocument);

        await expect(userService.create(userInput)).rejects.toThrow("User already exists");
        expect(userService.findByEmail).toHaveBeenCalledWith(userInput.email);
        expect(UserModel.create).not.toHaveBeenCalled();
    })

    it("should find user by email without password", async () => {
        const mockUser = { _id: "12345", email: userInput.email };
        const select = jest.fn().mockResolvedValue(mockUser);
        (UserModel.findOne as jest.Mock).mockReturnValue({ select });

        const result = await userService.findByEmail(userInput.email);

        expect(UserModel.findOne).toHaveBeenCalledWith({ email: userInput.email });
        expect(select).toHaveBeenCalledWith('-password');
        expect(result).toEqual(mockUser);
    })

    it("should find user by email with password", async () => {
        const mockUser = { _id: "12345", email: userInput.email, password: "hashed" };
        const select = jest.fn().mockResolvedValue(mockUser);
        (UserModel.findOne as jest.Mock).mockReturnValue({ select });

        const result = await userService.findByEmail(userInput.email, true);

        expect(UserModel.findOne).toHaveBeenCalledWith({ email: userInput.email });
        expect(select).toHaveBeenCalledWith('+password');
        expect(result).toEqual(mockUser);
    })

    it("should update a user", async () => {
        const userId = "12345";
        const updateInput = { name: "Jane Doe", email: "jane@doe.com" };
        const updatedUser = { _id: userId, ...updateInput };
        (UserModel.findOneAndUpdate as jest.Mock).mockResolvedValue(updatedUser);

        const result = await userService.update(userId, updateInput);

        expect(UserModel.findOneAndUpdate).toHaveBeenCalledWith(
            { _id: userId },
            updateInput,
            { returnOriginal: false }
        );
        expect(result).toEqual(updatedUser);
    })

    it("should get all users", async () => {
        const users = [{ _id: "1" }, { _id: "2" }];
        (UserModel.find as jest.Mock).mockResolvedValue(users);

        const result = await userService.getAll();

        expect(UserModel.find).toHaveBeenCalledWith({ deletedAt: null });
        expect(result).toEqual(users);
    })

    it("should get user by id", async () => {
        const userId = "12345";
        const user = { _id: userId };
        (UserModel.findById as jest.Mock).mockResolvedValue(user);

        const result = await userService.getById(userId);

        expect(UserModel.findById).toHaveBeenCalledWith(userId);
        expect(result).toEqual(user);
    })

    it("should delete user successfully", async () => {
        const userId = "12345";
        (UserModel.findByIdAndUpdate as jest.Mock).mockResolvedValue({ _id: userId });

        const result = await userService.delete(userId);

        expect(UserModel.findByIdAndUpdate).toHaveBeenCalledWith(
            userId,
            { deletedAt: expect.any(Date) }
        );
        expect(result).toBe(true);
    })

    it("should return false when delete does not find user", async () => {
        const userId = "99999";
        (UserModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

        const result = await userService.delete(userId);

        expect(UserModel.findByIdAndUpdate).toHaveBeenCalledWith(
            userId,
            { deletedAt: expect.any(Date) }
        );
        expect(result).toBe(false);
    })


});