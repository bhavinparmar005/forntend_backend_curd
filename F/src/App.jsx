import { useEffect, useState } from "react";
import axios from "axios";

const App = () => {
  const [product, setProduct] = useState({
    name: "",
    category: "",
    price: "",
    image: null,
  });

  const [data, setData] = useState([]);
  const [editId, setEditId] = useState(null);

  const getData = async () => {
    try {
      const res = await axios.get("http://localhost:3632");

      setData(res.data.products);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setProduct({
      ...product,
      [name]: name === "image" ? files[0] : value,
    });
  };

  const handleEdit = (item) => {
    setProduct({
      name: item.name,
      category: item.category,
      price: item.price,
      image: null,
    });
    setEditId(item._id);
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();

      if (editId) {
        const res = await axios.put(
          `http://localhost:3632/edit/${editId}`,
          product,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          },
        );

        setEditId(null);
      } else {
        const res = await axios.post("http://localhost:3632/add", product, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      }

      setProduct({
        name: "",
        category: "",
        price: "",
        image: null,
      });

      getData();
    } catch (error) {
      console.log(error);
    }
  };
  console.log(data);

  const handaleDetete = async (id) => {
    try {
      const res = await axios.delete(`http://localhost:3632/delete/${id}`);

      getData()
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <table
          border={1}
          cellSpacing={0}
          width="40%"
          style={{ margin: "auto" }}
        >
          <tr>
            <th colSpan={2} style={{ padding: "15px" }}>
              Add Product
            </th>
          </tr>

          <tr>
            <td style={{ padding: "10px" }}>Product Name</td>
            <td style={{ padding: "10px" }}>
              <input
                type="text"
                name="name"
                value={product.name}
                onChange={handleChange}
                placeholder="Product name"
              />
            </td>
          </tr>

          <tr>
            <td style={{ padding: "10px" }}>Category</td>
            <td style={{ padding: "10px" }}>
              <select
                name="category"
                value={product.category}
                onChange={handleChange}
                style={{ width: "100%", padding: "6px" }}
                required
              >
                <option value="">-- Select Category --</option>
                <option value="electronics">Electronics</option>
                <option value="fashion">Fashion</option>
                <option value="grocery">Grocery</option>
                <option value="books">Books</option>
              </select>
            </td>
          </tr>

          <tr>
            <td style={{ padding: "10px" }}>Price</td>
            <td style={{ padding: "10px" }}>
              <input
                type="number"
                name="price"
                value={product.price}
                onChange={handleChange}
                style={{ width: "100%", padding: "6px" }}
                required
              />
            </td>
          </tr>

          <tr>
            <td style={{ padding: "10px" }}>Image</td>
            <td style={{ padding: "10px" }}>
              <input
                type="file"
                name="image"
                onChange={handleChange}
                style={{ width: "100%" }}
              />
            </td>
          </tr>

          <tr>
            <th colSpan={2} style={{ padding: "15px" }}>
              <button type="submit" style={{ padding: "6px 20px" }}>
                {editId ? "update" : "add"}
              </button>
            </th>
          </tr>
        </table>
      </form>

      <br />
      <br />

      <h1 align="center">Product details </h1>

      <table border={1} cellSpacing={0} width="80%" style={{ margin: "auto" }}>
        <tr>
          <th>Sr.No</th>
          <th>Name</th>
          <th>Price</th>
          <th>Category</th>
          <th>Image</th>
          <th>edit</th>
          <th>delete</th>
        </tr>

        {data.map((item, index) => (
          <tr key={item._id}>
            <td>{index + 1}</td>
            <td>{item.name}</td>
            <td>{item.price}</td>
            <td>{item.category}</td>
            <td>
              <img
                src={`http://localhost:3632/${item.image}`}
                alt={item.name}
                width="80"
              />
            </td>
            <td>
              <button onClick={() => handleEdit(item)}>edit</button>
            </td>
            <td>
              <button onClick={() => handaleDetete(item._id)}>delete</button>
            </td>
          </tr>
        ))}
      </table>
    </>
  );
};

export default App;
