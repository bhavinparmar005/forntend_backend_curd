const express = require("express");
const app = express();
const port = 3632;
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
const mongoose = require("mongoose");

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/prodtcImage", express.static(path.join(__dirname, "prodtcImage")));

const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "prodtcImage/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

mongoose.connect("mongodb://localhost:27017/task");

const db = mongoose.connection;

db.once("open", (err) => {
  if (err) {
    console.log(err);
  }
  console.log("database connected!!");
});

const Imageupload = multer({ storage: fileStorage }).single("image");

const productSchema = mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  price: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
});

const productTbl = mongoose.model("demo", productSchema);

app.get("/", async (req, res) => {
  try {
    const product = await productTbl.find({});

    res.status(200).json({
      massage: "all data fetchd",
      products: product,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error all products",
      error: error.message,
    });
  }
});

app.post("/add", Imageupload, async (req, res) => {
  try {
    const add = new productTbl({
      name: req.body.name,
      category: req.body.category,
      price: req.body.price,
      image: "prodtcImage/" + req.file.filename,
    });
    await add.save();
    res.status(201).json({
      massage: "add product",
      product: add,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error all products",
      error: error.message,
    });
  }
});

app.put("/edit/:id", Imageupload, async (req, res) => {
  try {
    const id = req.params.id;

    const oldProduct = await productTbl.findById(id);
    if (!oldProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    let imageName = oldProduct.image;

    // agar new image aayi ho
    if (req.file) {
      const oldPath = path.join(
        __dirname,
        "prodtcImage",
        path.basename(oldProduct.image),
      );

      // old image delete
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }

      imageName = "prodtcImage/" + req.file.filename; // ✅ only filename
    }

    const updatedProduct = await productTbl.findByIdAndUpdate(
      id,
      {
        name: req.body.name,
        category: req.body.category,
        price: req.body.price,
        image: imageName,
      },
      { new: true },
    );

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Edit error",
      error: error.message,
    });
  }
});

app.delete("/delete/:id", async (req, res) => {
  try {
    const id = req.params.id;

    // pehle product find karo
    const product = await productTbl.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // image ka full path
    const imagePath = path.join(
      __dirname,
      "prodtcImage",
      path.basename(product.image),
    );

    // image delete from folder
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    // product delete from DB
    await productTbl.findByIdAndDelete(id);

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Delete error",
      error: error.message,
    });
  }
});

app.listen(port, (err) => {
  if (err) {
    console.log(err);
  }

  console.log("server connected !!!");
});
