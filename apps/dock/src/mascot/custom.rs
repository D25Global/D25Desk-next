//! The optional custom mascot, rendered from the six supplied portrait poses.

use d25desk_shell::icons::IconImage;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Pose {
    Idle,
    Sleeping,
    Thinking,
    Surprised,
    Happy,
    Winking,
    Disappointed,
}

fn decode(bytes: &[u8]) -> Option<IconImage> {
    let mut decoder = png::Decoder::new(std::io::Cursor::new(bytes));
    decoder.set_transformations(png::Transformations::EXPAND | png::Transformations::STRIP_16);
    let mut reader = decoder.read_info().ok()?;
    let mut rgba = vec![0; reader.output_buffer_size()?];
    let output = reader.next_frame(&mut rgba).ok()?;
    if output.color_type != png::ColorType::Rgba || output.bit_depth != png::BitDepth::Eight {
        return None;
    }

    let mut bgra = Vec::with_capacity(output.buffer_size());
    for pixel in rgba[..output.buffer_size()].as_chunks::<4>().0 {
        let alpha = u16::from(pixel[3]);
        bgra.extend_from_slice(&[
            (u16::from(pixel[2]) * alpha / 255) as u8,
            (u16::from(pixel[1]) * alpha / 255) as u8,
            (u16::from(pixel[0]) * alpha / 255) as u8,
            pixel[3],
        ]);
    }
    Some(IconImage {
        width: output.width,
        height: output.height,
        bgra,
    })
}

pub fn image(pose: Pose) -> Option<IconImage> {
    let bytes: &[u8] = match pose {
        Pose::Idle | Pose::Happy => {
            include_bytes!("../../assets/mascot-custom/44c5b3-5-new_version.png")
        }
        Pose::Sleeping => include_bytes!("../../assets/mascot-custom/input_ffd9b5_0.png"),
        Pose::Thinking => include_bytes!("../../assets/mascot-custom/d74d20a6afda.png"),
        Pose::Surprised => {
            include_bytes!("../../assets/mascot-custom/available_items_428ef5_revised.png")
        }
        Pose::Disappointed => include_bytes!("../../assets/mascot-custom/48d454-3-draft.jpg"),
        Pose::Winking => include_bytes!("../../assets/mascot-custom/0ec2ba-5-revised.png"),
    };
    decode(bytes)
}
