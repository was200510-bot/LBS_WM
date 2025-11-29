function getImageData(imageFile, callback) {
    const reader = new FileReader();
    reader.onload = function (event) {
        const img = new Image();
        img.onload = function () {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");

            canvas.width = img.width;
            canvas.height = img.height;

            ctx.drawImage(img, 0, 0);

            callback(ctx.getImageData(0, 0, canvas.width, canvas.height), canvas, ctx);
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(imageFile);
}

function textToBinary(text) {
    return text.split("").map(char => char.charCodeAt(0).toString(2).padStart(8, "0")).join("");
}

function binaryToText(binary) {
    let text = "";
    for (let i = 0; i < binary.length; i += 8) {
        let byte = binary.slice(i, i + 8);
        text += String.fromCharCode(parseInt(byte, 2));
    }
    return text;
}

// STOP CODE
const END = "1111111111111110";

function encryptData() {
    let text = document.getElementById("textToHide").value.trim();
    let fileInput = document.getElementById("fileToHide").files[0];

    // Read file if exists
    if (fileInput) {
        const reader = new FileReader();
        reader.onload = () => {
            let binary = Array.from(new Uint8Array(reader.result))
                .map(b => b.toString(2).padStart(8, "0"))
                .join("");

            hide(binary);
        };
        reader.readAsArrayBuffer(fileInput);
    } else if (text !== "") {
        let binaryData = textToBinary(text) + END;
        hide(binaryData);
    } else {
        alert("Please enter text or select a file.");
    }
}

function hide(binaryData) {
    let imageFile = document.getElementById("mainImage").files[0];
    if (!imageFile) return alert("Select an image!");

    getImageData(imageFile, (imageData, canvas, ctx) => {
        let data = imageData.data;

        if (binaryData.length > data.length)
            return alert("Data too large for this image!");

        for (let i = 0; i < binaryData.length; i++) {
            data[i * 4] = (data[i * 4] & 0xfe) | parseInt(binaryData[i]);
        }

        ctx.putImageData(imageData, 0, 0);

        let output = canvas.toDataURL();
        let a = document.createElement("a");
        a.href = output;
        a.download = "encoded_image.png";
        a.click();

        document.getElementById("saveHint").textContent = "Image saved successfully!";
    });
}

function extractData() {
    let file = document.getElementById("encodedImage").files[0];
    if (!file) return alert("Select image!");

    getImageData(file, (imageData) => {
        let data = imageData.data;

        let bits = "";
        for (let i = 0; i < data.length; i += 4) {
            bits += (data[i] & 1).toString();
            if (bits.endsWith(END)) break;
        }

        bits = bits.replace(END, "");

        let text = binaryToText(bits);

        document.getElementById("extractedOutput").innerHTML =
            "<strong>Extracted Text:</strong><br>" + text;
    });
}
