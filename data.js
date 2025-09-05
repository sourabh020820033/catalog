const fs = require("fs");


function baseToBigInt(valueStr, base) {
  const digits = valueStr.toLowerCase();
  let result = 0n;
  for (let i = 0; i < digits.length; i++) {
    const ch = digits[i];
    let digit;
    if (ch >= "0" && ch <= "9") digit = BigInt(ch.charCodeAt(0) - 48);
    else digit = BigInt(ch.charCodeAt(0) - 87); // 'a'->10
    if (digit >= BigInt(base)) {
      throw new Error(`Invalid digit '${ch}' for base ${base}`);
    }
    result = result * BigInt(base) + digit;
  }
  return result;
}


function parseShares(json) {
  const shares = [];
  for (let key in json) {
    if (key === "keys") continue;
    const base = parseInt(json[key].base, 10);
    const valueStr = json[key].value;
    const y = baseToBigInt(valueStr, base);
    const x = BigInt(parseInt(key));
    shares.push({ x, y, index: key });
  }
  return shares;
}


function lagrangeInterpolation(x, shares, k) {
  let result = 0n;
  for (let i = 0; i < k; i++) {
    let xi = shares[i].x;
    let yi = shares[i].y;
    let termNum = yi;
    let termDen = 1n;

    for (let j = 0; j < k; j++) {
      if (i === j) continue;
      let xj = shares[j].x;
      termNum *= (x - xj);
      termDen *= (xi - xj);
    }
    result += termNum / termDen;
  }
  return result;
}


function solveSecretAndDetect(json) {
  const k = json.keys.k;
  const shares = parseShares(json);

  
  const secret = lagrangeInterpolation(0n, shares, k);

 
  const good = [];
  const bad = [];
  for (let sh of shares) {
    const expected = lagrangeInterpolation(sh.x, shares, k);
    if (expected === sh.y) {
      good.push(sh.index);
    } else {
      bad.push(sh.index);
    }
  }

  return { secret: secret.toString(), good, bad };
}


const input = JSON.parse(fs.readFileSync("catalog.json", "utf8"));
const result = solveSecretAndDetect(input);


console.log(" Secret Key (constant term) =", result.secret);
console.log(" Correct Shares =", result.good);
console.log(" Wrong Shares =", result.bad);
