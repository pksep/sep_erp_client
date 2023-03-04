
const blockTemplates = {
	shapeSize: 300,
	shapePayload: {
		type: "object",
		properties: {
			id: { type: "number" },
			name: { type: "string" },
			type_object: { type: "string" },
			articl: { type: "string" }
		}
	},
	shapeBuilder: shapeBuilder,
};

/**
 * TextShape
 * Shape
 * LODStyle,
 * ShapeStyle
 * @param {*} data 
 * @param {*} param1 
 * @returns 
 */
function shapeBuilder(data, { Shape, ...Template}) {
	const shape = Shape.Rectangle(350, 180, 10);
	const { payload } = data;
	// const shape = Shape.PathShape("M 100 0 L 200 100 L 200 200 L 0 200 L 0 100 Z");


	console.log("shape: ", shape);
	console.log("data: ", data);
	console.log("Template: ", Template);

	shape.classed("gly_purple_fill", true);
	shape.classed("black", true);
	shape.attr("align", "center")

	shape.classed("gly-selectable", true);
	shape.append("rect")
		.attr("width", "100px")
		.attr("height", "50px")
		.attr("rx", "20")
		.attr("ry", "20")
		.attr("y", "30px")
		.style("fill", "rgb(16, 18, 19)")
	shape.append("rect")
		.attr("width", "100px")
		.attr("height", "50px")
		.attr("rx", "20")
		.attr("ry", "20")
		.attr("y", "130px")
		.style("fill", "rgb(16, 18, 19)")
	shape.append("rect")
		.attr("width", "100px")
		.attr("height", "50px")
		.attr("rx", "20")
		.attr("ry", "20")
		.attr("y", "30px")
		.attr("x", "120px")
		.style("fill", "rgb(16, 18, 19)")
	shape.append("rect")
		.attr("width", "100px")
		.attr("height", "50px")
		.attr("rx", "20")
		.attr("ry", "20")
		.attr("y", "130px")
		.attr("x", "120px")
		.style("fill", "rgb(16, 18, 19)")
	shape.append("rect")
		.attr("width", "100px")
		.attr("height", "50px")
		.attr("rx", "20")
		.attr("ry", "20")
		.attr("y", "30px")
		.attr("x", "240px")
		.style("fill", "rgb(16, 18, 19)")
	shape.append("rect")
		.attr("width", "100px")
		.attr("height", "50px")
		.attr("rx", "20")
		.attr("ry", "20")
		.attr("y", "130px")
		.attr("x", "240px")
		.style("fill", "rgb(16, 18, 19)")
	
	shape.append("text")
		.classed("gly_text", true)
		.classed("dark", true)
		.style("font-size", "16px")
		.style("font-weight", "bold")
		.attr("text-anchor", "middle")
		.attr("alignment-baseline", "middle")
		.attr("x", "170px")
		.attr("y", "-10px")
		.text(`Название: ${payload.name.length > 30 ? payload.name.slice(0, 30) + "..." : payload.name}`)
	shape.append("text")
		.classed("gly_text", true)
		.classed("dark", true)
		.text("Тип объекта: " + payload.type_object)
		.attr("x", "70px")
		.attr("y", "-50px")
	shape.append("text")
		.classed("gly_text", true)
		.classed("dark", true)
		.text("id: " + payload.id)
		.attr("x", "20px")
		.attr("y", "-30px")
		

	console.log("shape: ", shape);
	console.log("data: ", data);
	console.log("Template: ", Template);
	return shape;
}
export default blockTemplates;